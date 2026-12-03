import * as domToSvg from 'dom-to-svg';

// expose globally so you can use it in DevTools
window.domToSvg = domToSvg;
window.getSelectedRect = () => {
    const selRects = [...document.querySelectorAll('.selected-text').values()]
        .map(e => e.getBoundingClientRect());

    let minX = Number.MAX_SAFE_INTEGER;
    let minY = Number.MAX_SAFE_INTEGER;

    let maxX = Number.MIN_SAFE_INTEGER;
    let maxY = Number.MIN_SAFE_INTEGER;

    for (const r of selRects) {
        minX = Math.min(minX, r.left);
        minY = Math.min(minY, r.top);

        maxX = Math.max(maxX, r.right);
        maxY = Math.max(maxY, r.bottom);
    }

    return new DOMRectReadOnly(minX, minY, maxX - minX, maxY - minY);
};
window.saveScreenShot = async (file, crop = 'none') => {
    const viewLines = document.querySelector('.view-lines');

    let captureArea;
    try {
        captureArea = getSelectedRect();
        // console.info('Capture area: ', captureArea);
        //
        // const txt = [...viewLines.children]
        //     .filter(c => rectContains(captureArea, c.getBoundingClientRect()))
        //     .sort((l1, l2) => l1.style.top.substring(0, l1.style.top.length - 2) - l2.style.top.substring(0, l2.style.top.length - 2))
        //     .map(c => c.textContent)
        //     .join('\n');
        //
        // console.log('Text inside:\n' + txt);
    } catch {
        captureArea = viewLines.getBoundingClientRect();
        console.warn('Capture area is the whole screen');
    }

    const svg = domToSvg.elementToSVG(viewLines, { captureArea });
    await domToSvg.inlineResources(svg.documentElement);
    const txt = new XMLSerializer().serializeToString(svg);

    await fetch(`https://localhost:3000/save?file=${file}&crop=${crop}`, {
        method: 'POST',
        body: txt,
    });
};

const rectContains = (outer, inner) => (
    // outer.left <= inner.left &&
    // outer.right >= inner.right &&
    outer.top <= inner.top &&
    outer.bottom >= inner.bottom
);

console.log('screenshot-from-devtools loaded. Use window.saveScreenShot(file, crop?)');
