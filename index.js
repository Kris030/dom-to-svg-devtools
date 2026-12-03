import * as domToSvg from "dom-to-svg";

// expose globally so you can use it in DevTools
window.domToSvg = domToSvg;
window.getSelectedRect = async (viewLines) => {
    const doc = document.querySelector('.monaco-editor').getAttribute('data-uri');
    const sel = await (await fetch(`https://localhost:3000/selection?confirmInFile=${doc}`, { method: 'GET' })).text();
    const cont = [...(viewLines ?? document.querySelector('.view-lines')).children]
        .sort((l1, l2) => l1.style.top.substring(0, l1.style.top.length - 2) - l2.style.top.substring(0, l2.style.top.length - 2))
        .map(c => c.textContent)
        .join('\n');
    const idx = cont.indexOf(sel);

    console.log(cont);
    console.log(sel);
    console.log(idx);

    return new DOMRectReadOnly();
};
window.saveScreenShot = async (file, crop = 'none') => {
    const viewLines = document.querySelector('.view-lines');

    let captureArea = undefined;
    try {
        captureArea = await getSelectedRect(viewLines);
    } catch { }

    const svg = domToSvg.elementToSVG(viewLines, { captureArea });
    await domToSvg.inlineResources(svg.documentElement);
    const txt = new XMLSerializer().serializeToString(svg);

    return await fetch(`https://localhost:3000/save?file=${file}&crop=${crop}`, {
        method: 'POST',
        body: txt,
    });
};

console.log('screenshot-from-devtools loaded. Use window.saveScreenShot(file, crop?)');
