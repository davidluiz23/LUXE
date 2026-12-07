// js/updates-banner.js
//
// Shows the latest active row from the `site_updates` table (posted
// from the admin panel) as a small dismissible banner at the top of
// the page. Fails silently if Supabase isn't configured or there's
// no active update — never blocks page rendering.

document.addEventListener('DOMContentLoaded', async () => {
    if (!window.LuxeUpdates || !window.isSupabaseConfigured || !window.isSupabaseConfigured()) return;

    // Don't nag people who already dismissed today's update.
    const seenKey = 'luxe_dismissed_update';

    try {
        const updates = await window.LuxeUpdates.getActive();
        if (!updates || !updates.length) return;
        const update = updates[0];

        if (localStorage.getItem(seenKey) === update.id) return;

        const banner = document.createElement('div');
        banner.id = 'luxeUpdateBanner';
        banner.className = 'atelier-announcement';
        banner.setAttribute('role', 'region');
        banner.setAttribute('aria-label', 'Store announcement');
        banner.innerHTML = `
            <p><strong>${escapeHtmlBanner(update.title)}</strong> <span>${escapeHtmlBanner(update.message)}</span></p>
            <button type="button" aria-label="Dismiss announcement" id="luxeUpdateBannerClose">Close</button>
        `;
        document.body.prepend(banner);

        document.getElementById('luxeUpdateBannerClose').addEventListener('click', () => {
            localStorage.setItem(seenKey, update.id);
            banner.remove();
        });
    } catch (e) {
        // Silent — a broken banner should never break the storefront.
        console.warn('ALKEBULAN: could not load site update banner', e);
    }
});

function escapeHtmlBanner(value) { return window.LuxeUtils.escapeHtml(value); }
