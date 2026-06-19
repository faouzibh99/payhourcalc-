/* ==========================================================================
   PayHourCalc.com — AdSense slots
   --------------------------------------------------------------------------
   Every ad placement on this site is a <div class="adsense-slot"> with
   data-slot / data-size attributes. Right now they just render a labeled
   placeholder box so you can see where ads will appear.

   TO GO LIVE WITH REAL ADS:
   1. Get approved by Google AdSense (see README.md).
   2. Paste your AdSense script tag in the <head> of every HTML page,
      right where it says <!-- REPLACE WITH YOUR ADSENSE CODE -->.
   3. Replace the placeholder <div> in each .adsense-slot with your real
      <ins class="adsbygoogle"> ad unit code from the AdSense dashboard.
   ========================================================================== */

(function () {
  'use strict';

  function logSlots() {
    const slots = document.querySelectorAll('.adsense-slot');
    if (!slots.length) return;
    console.info(`[AdSense] ${slots.length} ad slot(s) found on this page:`);
    slots.forEach(slot => {
      console.info(`  → slot="${slot.dataset.slot || 'unnamed'}" size="${slot.dataset.size || 'auto'}"`);
      if (!slot.textContent.trim()) {
        slot.textContent = `Ad slot: ${slot.dataset.slot || ''} (${slot.dataset.size || 'responsive'})`;
      }
    });
  }

  document.addEventListener('DOMContentLoaded', logSlots);
})();

/* REPLACE WITH YOUR ADSENSE CODE
   Once approved, your <head> snippet looks like this:

   <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX"
     crossorigin="anonymous"></script>

   And each ad slot becomes something like:

   <ins class="adsbygoogle"
        style="display:block"
        data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
        data-ad-slot="XXXXXXXXXX"
        data-ad-format="auto"
        data-full-width-responsive="true"></ins>
   <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
*/
