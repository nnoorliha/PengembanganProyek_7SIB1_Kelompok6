const isLocalPreview = window.location.protocol === 'file:'
    || window.location.hostname === 'localhost'
    || window.location.hostname === '127.0.0.1';

window.PPDB_API_CONFIG = {
    // Browser hanya menerima URL API, bukan kredensial PostgreSQL.
    // Preview lokal memakai container API lokal; deployment memakai domain VPS.
    apiBaseUrl: isLocalPreview
        ? 'http://127.0.0.1:3025'
        // Deployment: ikuti domain yang sedang dibuka (alwashliyah.wonder-kid.site
        // atau johor.mas-alwashliyah.com) supaya API tetap same-origin.
        : window.location.origin
};
