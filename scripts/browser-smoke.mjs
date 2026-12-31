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
const chapterTitles = ['Where It All Began', 'Our Memories', 'What Makes Us Special', 'How I See You', "My Mistakes & I'm Sorry", 'My Promise', 'At Midnight'];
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
  const target = await waitFor(() => evaluate(`(() => {
    const button = [...document.querySelectorAll('button,[role="button"]')]
      .find((item) => (item.innerText || item.textContent || item.getAttribute('aria-label') || '').trim().includes(${JSON.stringify(text)}));
    if (!button || button.disabled) return false;
    const rect = button.getBoundingClientRect();
    const style = getComputedStyle(button);
    if (rect.width < 2 || rect.height < 2 || style.visibility === 'hidden' || style.display === 'none') return false;
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  })()`), `visible enabled button: ${text}`, 10000);
  await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: target.x, y: target.y });
  await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: target.x, y: target.y, button: 'left', clickCount: 1 });
  await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: target.x, y: target.y, button: 'left', clickCount: 1 });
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
  const failedResponses = [];
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Network.responseReceived' && message.params.response.status >= 400) {
      failedResponses.push({ status: message.params.response.status, url: message.params.response.url });
    }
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
  await cdp('Network.enable');

  await cdp('Page.navigate', { url: 'http://127.0.0.1:3000/' });
  await waitFor(() => evaluate(`[...document.querySelectorAll('button')].some(b => b.innerText.toLowerCase().includes('start the journey'))`), 'landing page');
  // Enter the driving scene before viewport emulation. Mobile emulation can
  // trigger a fresh responsive layout/intro animation, so test the landing
  // layout first, then exercise all viewport sizes in the actual driving UI.
  await clickButtonByText('Start the journey');
  await waitFor(() => evaluate(`document.querySelector('canvas') !== null && !!document.querySelector('button[aria-label="Auto-Drive to the next unlocked stop"]')`), '3D road and driving controls', 30000);
  console.log('PASS landing page -> 3D road');
  await checkViewport(390, 844, true);
  await checkViewport(375, 812, true);
  await checkViewport(812, 375, true);
  await checkViewport(844, 390, true);
  await checkViewport(390, 844, true);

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
    await waitFor(() => evaluate(`document.body.innerText.includes(${JSON.stringify('Parked · Visit ' + chapterTitles[chapter - 1])})`), `park at chapter ${chapter}`, 90000);
    const parkedHud = await waitFor(() => evaluate(`(() => {
      const button = [...document.querySelectorAll('button')].find(b => b.innerText.includes('Show Controls'));
      return !!button && button.getAttribute('aria-expanded') === 'false';
    })()`), `driving HUD auto-collapses at chapter ${chapter}`, 3000).catch(async () => {
      const state = await evaluate(`(() => ({
        buttons: [...document.querySelectorAll('button')].map(b => ({ text: b.innerText, expanded: b.getAttribute('aria-expanded') })),
        parked: document.body.innerText.includes('Parked · Visit')
      }))()`);
      throw new Error(`Driving HUD did not auto-collapse at chapter ${chapter}: ${JSON.stringify(state)}`);
    });
    await clickButtonByText('Show Controls');
    await waitFor(() => evaluate(`[...document.querySelectorAll('button')].some(b => b.innerText.includes('Hide Controls'))`), 'HUD can reopen while parked');
    await clickButtonByText('Hide Controls');
    console.log(`PASS Parked state and HUD collapse/reopen at chapter ${chapter}`);
    await clickButtonByText('Parked · Visit');
    await waitFor(() => evaluate(`document.querySelector('main')?.getAttribute('data-active-chapter') === ${JSON.stringify(String(chapter))}`), `chapter ${chapter} opens`, 20000);
    await waitFor(() => evaluate(`![...document.querySelectorAll('div')].some(el => el.style.animation?.includes('curtainFadePulse'))`), `chapter ${chapter} entrance curtain clears`, 5000);
    console.log(`PASS Auto-Drive -> Park -> Visit chapter ${chapter}`);

    if (chapter === 3) {
      await waitFor(() => evaluate(`document.querySelectorAll('.c3-point').length >= 12 && [...document.querySelectorAll('h1')].some(el => el.innerText.includes('OUR UNIVERSES'))`), 'Chapter III paired universe points render', 18000);
      await waitFor(() => evaluate(`[...document.querySelectorAll('button')].some(b => b.innerText.includes('MIX OUR UNIVERSES') && !b.disabled)`), 'Chapter III mix control becomes available', 18000);
      await clickButtonByText('MIX OUR UNIVERSES');
      await waitFor(() => evaluate(`document.querySelector('.c3-reveal-screen') && getComputedStyle(document.querySelector('.c3-reveal-screen')).opacity === '1'`), 'Chapter III cosmic merge reveals full-screen GIF and compatibility text', 12000);
      const reveal = await waitFor(() => evaluate(`(() => {
        const image = document.querySelector('.c3-reveal-screen img');
        const text = document.querySelector('.c3-reveal-screen')?.innerText || '';
        const rect = image?.getBoundingClientRect();
        return image && image.complete && image.naturalWidth > 0 && rect && rect.width > 120 && text.includes('Not the same.') && text.includes('Different rhythms.') && text.includes('A little patience.')
          ? { width: image.naturalWidth, height: image.naturalHeight, renderedWidth: rect.width }
          : false;
      })()`), 'Chapter III full-screen cosmic GIF and compatibility explanation load', 12000);
      if (!reveal) throw new Error('Chapter III full-screen GIF or compatibility explanation is missing');
      const compatibilityLines = await evaluate(`document.querySelectorAll('.c3-reveal-screen .c3-blend-line').length`);
      if (compatibilityLines !== 2) throw new Error(`Chapter III expected 2 concise finale anchor lines, found ${compatibilityLines}`);
      console.log('PASS Chapter III paired points, feathered cosmic GIF and concise poster-style finale');
    }

    if (chapter === 4 || chapter === 5 || chapter === 7) {
      const layout = await evaluate(`(() => {
        const utility = document.querySelector('button[aria-label="Return to road"]');
        const heading = [...document.querySelectorAll('h1,h2')].find(el => el.getBoundingClientRect().width > 0);
        if (!heading) return null;
        const t = heading.getBoundingClientRect();
        const u = utility?.getBoundingClientRect();
        const overlapsUtility = Boolean(u && t.left < u.right && t.right > u.left && t.top < u.bottom && t.bottom > u.top);
        return { headingTop: t.top, headingBottom: t.bottom, viewportHeight: innerHeight, overlapsUtility };
      })()`);
      if (!layout || layout.headingTop < 40 || layout.headingBottom > layout.viewportHeight + 2 || layout.overlapsUtility) {
        throw new Error(`Chapter ${chapter} heading/utility overlap or clipping: ${JSON.stringify(layout)}`);
      }
      console.log(`PASS Chapter ${chapter} heading clear of chapter header`);
    }

    if (chapter === 6) {
      const touchTargets = await evaluate(`(() => [...document.querySelectorAll('button')].filter(b => /^(0[1-9]|10) ·/.test(b.innerText.trim())).map(b => Math.round(b.getBoundingClientRect().height)))()`);
      if (!touchTargets.length || touchTargets.some(height => height < 44)) throw new Error('Chapter VI promise controls have touch targets smaller than 44px');
      console.log('PASS Chapter VI promise controls meet 44px touch target minimum');
    }

    if (chapter === 7) {
      await clickButtonByText('Break the seal & open letter');
      await waitFor(() => evaluate(`document.querySelector('[aria-label="Space reserved for your final line"]') !== null`), 'Chapter VII final-line space', 15000);
      const fireworks = await waitFor(() => evaluate(`document.querySelectorAll('.skies-firework').length`), 'Chapter VII fireworks reveal', 8000);
      if (fireworks < 3) throw new Error(`Chapter VII finale fireworks are missing (found ${fireworks})`);
      const letterPolish = await evaluate(`(() => ({ lowPressure: document.body.innerText.includes('No need to reply right now.'), keepReading: [...document.querySelectorAll('button')].some(b => b.innerText.trim() === 'Keep reading'), mask: getComputedStyle(document.querySelector('.skies-letter-viewport')).maskImage }))()`);
      if (!letterPolish.lowPressure || !letterPolish.keepReading || letterPolish.mask === 'none') throw new Error(`Chapter VII reading controls or scroll fade missing: ${JSON.stringify(letterPolish)}`);
      console.log('PASS Chapter VII envelope, letter fade masks, keep-reading option, low-pressure copy and fireworks');
    }

    await clickButtonByText('Return to Road');
    // Let the 810ms cinematic return complete before querying the remounted road UI.
    await sleep(1000);
    await waitFor(() => evaluate(`!!document.querySelector('button[aria-label="Auto-Drive to the next unlocked stop"]')`), `road HUD returns after chapter ${chapter}`, 20000);
    const roadCanvas = await evaluate(`document.querySelectorAll('canvas').length`);
    if (!roadCanvas) {
      const state = await evaluate(`({ text: document.body.innerText.slice(0, 500), buttons: [...document.querySelectorAll('button')].map(b => b.innerText).slice(0, 12) })()`);
      throw new Error(`Road HUD returned but 3D scene canvas did not remount after chapter ${chapter}: ${JSON.stringify(state)}`);
    }
    console.log(`PASS return-to-road scene remount after chapter ${chapter}`);
  }

  if (failedResponses.length) throw new Error(`Failed network responses: ${failedResponses.map(x => `${x.status} ${x.url}`).join(' | ')}`);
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
