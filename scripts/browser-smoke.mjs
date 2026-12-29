import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const chromePath = process.argv[2] || process.env.CHROME_PATH || 'google-chrome';
const chrome = spawn(chromePath, [
  '--headless=new', '--no-sandbox', '--disable-dev-shm-usage',
  '--enable-webgl', '--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader',
  '--remote-debugging-port=9222', '--remote-allow-origins=*',
  '--user-data-dir=/tmp/skies-chrome-smoke', 'about:blank',
], { stdio: 'ignore' });

const failures = [];
let socket;
let nextId = 0;
const pending = new Map();

async function waitFor(check, label, timeout = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      const value = await check();
      if (value) return value;
    } catch {}
    await sleep(250);
  }
  throw new Error(`Timed out waiting for: ${label}`);
}

async function cdp(method, params = {}) {
  const id = ++nextId;
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`CDP timeout: ${method}`));
    }, 12000);
    pending.set(id, { resolve, reject, timeout });
    socket.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(expression) {
  const result = await cdp('Runtime.evaluate', {
    expression, returnByValue: true, awaitPromise: true,
    userGesture: true, includeCommandLineAPI: true,
  });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  }
  return result.result?.value;
}

async function checkViewport(width, height, mobile) {
  await cdp('Emulation.setDeviceMetricsOverride', {
    width, height, deviceScaleFactor: mobile ? 2 : 1, mobile,
  });
  await cdp('Emulation.setTouchEmulationEnabled', { enabled: mobile, maxTouchPoints: 1 });
  await sleep(500);
  const metrics = await evaluate(`(() => ({
    width: innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    bodyWidth: document.body.scrollWidth,
    height: innerHeight
  }))()`);
  if (metrics.documentWidth > width + 2 || metrics.bodyWidth > width + 2) {
    throw new Error(`Horizontal overflow at ${width}px: ${JSON.stringify(metrics)}`);
  }
  console.log(`PASS viewport ${width}x${height} ${mobile ? '(touch emulation)' : '(desktop)'}`);
}

async function clickButtonByText(text) {
  const found = await evaluate(`(() => {
    const button = [...document.querySelectorAll('button,[role="button"]')]
      .find((item) => (item.innerText || item.getAttribute('aria-label') || '').includes(${JSON.stringify(text)}));
    if (!button || button.disabled) return false;
    button.click();
    return true;
  })()`);
  if (!found) throw new Error(`Could not click enabled button: ${text}`);
}

async function main() {
  await waitFor(async () => {
    try { return (await fetch('http://127.0.0.1:9222/json/version')).ok; } catch { return false; }
  }, 'Chrome DevTools endpoint');
  const targetResponse = await fetch('http://127.0.0.1:9222/json/new?about:blank', { method: 'PUT' });
  const target = await targetResponse.json();
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (!message.id || !pending.has(message.id)) return;
    const item = pending.get(message.id);
    pending.delete(message.id);
    clearTimeout(item.timeout);
    if (message.error) item.reject(new Error(message.error.message));
    else item.resolve(message.result);
  });

  const pageErrors = [];
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') {
      pageErrors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
    }
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') {
      pageErrors.push(message.params.entry.text);
    }
  });

  await cdp('Page.enable');
  await cdp('Runtime.enable');
  await cdp('Log.enable');

  await cdp('Page.navigate', { url: 'http://127.0.0.1:3000/' });
  await waitFor(() => evaluate(`[...document.querySelectorAll('button')].some(b => b.innerText.includes('START OUR JOURNEY'))`), 'landing page');
  await checkViewport(390, 844, true);
  await clickButtonByText('START OUR JOURNEY');
  await waitFor(() => evaluate(`document.querySelector('canvas') !== null && !!document.querySelector('button[aria-label="Auto-Drive to the next unlocked stop"]')`), '3D road and driving controls', 30000);
  console.log('PASS landing page -> 3D road');

  // Verify the touch steering control receives a real emulated touch gesture.
  const touchPoint = await evaluate(`(() => {
    const button = document.querySelector('button[aria-label="Steer left"]');
    if (!button) return null;
    const r = button.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  })()`);
  if (!touchPoint) throw new Error('Mobile steering control is missing');
  await cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...touchPoint, id: 1 }] });
  await sleep(180);
  await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ ...touchPoint, id: 1 }] });
  console.log('PASS touch steering press/release');

  // Verify keyboard driving input can be pressed and released without browser errors.
  await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'w', code: 'KeyW', windowsVirtualKeyCode: 87 });
  await sleep(350);
  await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'w', code: 'KeyW', windowsVirtualKeyCode: 87 });
  console.log('PASS keyboard drive press/release');

  // Drive through each unlocked stop, enter its chapter, then return to unlock the next.
  for (let chapter = 1; chapter <= 7; chapter += 1) {
    await checkViewport(chapter === 4 || chapter === 5 || chapter === 7 ? 390 : 1365,
      chapter === 4 || chapter === 5 || chapter === 7 ? 844 : 900,
      chapter === 4 || chapter === 5 || chapter === 7);

    await waitFor(() => evaluate(`(() => {
      const button = document.querySelector('button[aria-label="Auto-Drive to the next unlocked stop"]');
      return !!button && !button.disabled;
    })()`), `Auto-Drive available for chapter ${chapter}`, 20000);
    await evaluate(`document.querySelector('button[aria-label="Auto-Drive to the next unlocked stop"]').click()`);
    if (chapter === 1) {
      // Manual throttle must cancel an active Auto-Drive target cleanly.
      await sleep(450);
      await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'w', code: 'KeyW', windowsVirtualKeyCode: 87 });
      await sleep(180);
      await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'w', code: 'KeyW', windowsVirtualKeyCode: 87 });
      await waitFor(() => evaluate(`!document.querySelector('button[aria-label="Auto-Drive to the next unlocked stop"]')?.disabled`), 'manual input cancels Auto-Drive', 10000);
      console.log('PASS manual throttle interrupts Auto-Drive');
      await evaluate(`document.querySelector('button[aria-label="Auto-Drive to the next unlocked stop"]').click()`);
    }
    await waitFor(() => evaluate(`document.body.innerText.includes('Parked · Visit')`), `park at chapter ${chapter}`, 65000);
    const parkedHud = await evaluate(`(() => {
      const button = [...document.querySelectorAll('button')].find(b => b.innerText.includes('Show Controls'));
      return !!button && button.getAttribute('aria-expanded') === 'false';
    })()`);
    if (!parkedHud) throw new Error(`Driving HUD did not auto-collapse at chapter ${chapter}`);
    await clickButtonByText('Show Controls');
    await waitFor(() => evaluate(`[...document.querySelectorAll('button')].some(b => b.innerText.includes('Hide Controls'))`), 'HUD can reopen while parked');
    await clickButtonByText('Hide Controls');
    console.log(`PASS Parked state and HUD collapse/reopen at chapter ${chapter}`);
    await clickButtonByText('Parked · Visit');
    await waitFor(() => evaluate(`document.body.innerText.includes(${JSON.stringify(String(chapter).padStart(2, '0') + ' / 07')})`), `chapter ${chapter} opens`, 20000);
    await waitFor(() => evaluate(`![...document.querySelectorAll('div')].some(el => el.style.animation?.includes('curtainFadePulse'))`), `chapter ${chapter} entrance curtain clears`, 5000);
    console.log(`PASS Auto-Drive -> Park -> Visit chapter ${chapter}`);

    if (chapter === 4 || chapter === 5 || chapter === 7) {
      const layout = await evaluate(`(() => {
        const header = document.querySelector('header');
        const heading = [...document.querySelectorAll('h1,h2')].find(el => el.getBoundingClientRect().width > 0);
        if (!header || !heading) return null;
        const h = header.getBoundingClientRect();
        const t = heading.getBoundingClientRect();
        return { headerBottom: h.bottom, headingTop: t.top, headingBottom: t.bottom, viewportHeight: innerHeight };
      })()`);
      if (!layout || layout.headingTop < layout.headerBottom - 2 || layout.headingBottom > layout.viewportHeight + 2) {
        throw new Error(`Chapter ${chapter} header/title overlap or clipping: ${JSON.stringify(layout)}`);
      }
      console.log(`PASS Chapter ${chapter} heading clear of chapter header`);
    }

    if (chapter === 7) {
      await clickButtonByText('Break the seal & open letter');
      await waitFor(() => evaluate(`document.querySelector('[aria-label="Space reserved for your final line"]') !== null`), 'Chapter VII final-line space', 15000);
      const fireworks = await evaluate(`document.querySelectorAll('.skies-firework').length`);
      if (fireworks < 3) throw new Error('Chapter VII finale fireworks are missing');
      console.log('PASS Chapter VII envelope, final-line space and fireworks');
    }

    await clickButtonByText('Return to Road');
    try {
      await waitFor(() => evaluate(`![...document.querySelectorAll('div')].some(el => el.style.animation?.includes('curtainFadePulse'))`), `chapter ${chapter} exit curtain clears`, 5000);
    } catch (error) {
      const state = await evaluate(`(() => ({
        text: document.body.innerText.slice(0, 700),
        curtain: [...document.querySelectorAll('div')].filter(el => el.style.animation?.includes('curtainFadePulse')).map(el => el.style.animation),
        buttons: [...document.querySelectorAll('button')].map(b => ({ text: b.innerText, disabled: b.disabled })).slice(0, 12)
      }))()`);
      throw new Error(`Chapter ${chapter} return transition did not clear: ${JSON.stringify(state)}; ${error.message}`);
    }
    await waitFor(() => evaluate(`!!document.querySelector('button[aria-label="Auto-Drive to the next unlocked stop"]')`), `road HUD returns after chapter ${chapter}`, 20000);
    const roadCanvas = await evaluate(`document.querySelectorAll('canvas').length`);
    if (!roadCanvas) {
      const state = await evaluate(`({ text: document.body.innerText.slice(0, 500), buttons: [...document.querySelectorAll('button')].map(b => b.innerText).slice(0, 12) })()`);
      throw new Error(`Road HUD returned but 3D scene canvas did not remount after chapter ${chapter}: ${JSON.stringify(state)}`);
    }
    console.log(`PASS return-to-road scene remount after chapter ${chapter}`);
  }

  if (pageErrors.length) throw new Error(`Browser console/runtime errors: ${pageErrors.join(' | ')}`);
  console.log('PASS no browser runtime exceptions or console errors');
}

try {
  await main();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  try { socket?.close(); } catch {}
  chrome.kill('SIGTERM');
}
