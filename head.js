/* Runs before first paint: if we arrived by an in-site link, start under the black veil and fade up. */
try { if (sessionStorage.getItem('wf-nav')) { sessionStorage.removeItem('wf-nav'); document.documentElement.classList.add('arriving'); } } catch (e) {}
