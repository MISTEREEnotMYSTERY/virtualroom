// Asks for the class code before joining the virtual room.
(function () {
  let joined = false;
  const gate = document.createElement('form');
  gate.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#0d1117;color:#f5f2eb;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;text-align:center;padding:24px;font:600 20px system-ui';
  gate.innerHTML = '<label for="gc">Enter the class code</label><input id="gc" maxlength="6" autocomplete="off" style="font:700 28px system-ui;width:8em;text-align:center;text-transform:uppercase;padding:10px;border-radius:10px;border:0"><button style="font:700 18px system-ui;padding:10px 28px;border:0;border-radius:10px;background:#3b82f6;color:#fff">Enter room</button><p role="status"></p>';
  document.documentElement.appendChild(gate);
  const input = gate.querySelector('input'), msg = gate.querySelector('p');

  // Ignore movement keys while locked
  window.addEventListener('keydown', e => { if (!joined) e.stopImmediatePropagation(); }, true);

  window.roomGate = function (sb, ch, onStatus) {
    const secondsLeft = async code => {
      const { data, error } = await sb.rpc('check_code', { attempt: code });
      if (error) throw error;
      return data;
    };
    async function enter(code) {
      msg.textContent = 'Checking...';
      try {
        if (!await secondsLeft(code)) { msg.textContent = 'That code is wrong or has expired.'; return; }
      } catch { msg.textContent = 'Cannot reach the room. Try again.'; return; }
      if (joined) return;
      joined = true;
      sessionStorage.setItem('roomCode', code);
      gate.style.display = 'none';
      ch.subscribe(onStatus);
      setInterval(async () => {
        try { if (!await secondsLeft(code)) location.reload(); } catch {} // reload disconnects chat and mic
      }, 5000);
    }
    gate.onsubmit = e => { e.preventDefault(); enter(input.value); };
    const saved = sessionStorage.getItem('roomCode');
    if (saved) enter(saved);
  };
})();
