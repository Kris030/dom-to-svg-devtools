import { pipeline } from 'stream/promises';
import { text } from 'stream/consumers';
import { createWriteStream } from 'fs';
import { spawn } from 'child_process';
import * as fs from 'fs/promises';
import * as https from 'https';

const key = await fs.readFile('localhost-key.pem');
const cert = await fs.readFile('localhost.pem');

https.createServer({ key, cert, }, async (req, res) => {
    const url = new URL(`http://${process.env.HOST ?? 'localhost'}${req.url}`);

    console.log(url.pathname);

    if (req.method === 'POST' || url.pathname === '/save') {
        await handleSave(url, req, res);
    } else if (req.method === 'GET' || url.pathname === '/selection') {
        await handleGetSelection(url, req, res);
    } else {
        res.statusCode = 404;
        res.end();
    }
}).listen(3000, () => console.log('HTTPS server on 3000'));

async function handleSave(url, req, res) {
    const filename = `../../report/res/${(url.searchParams.get('file') ?? 'output')}.svg`;
    const crop = url.searchParams.get('crop') ?? 'none';

    let stream;
    if (crop === 'inkscape') {
        const proc = spawn('inkscape', ['--pipe', '-lD', `--export-filename=${filename}`]);
        stream = proc.stdin;
    } else {
        stream = createWriteStream(filename);
    }

    try {
        res.setHeader('Access-Control-Allow-Origin', '*');

        await pipeline(req, stream);

        res.end('ok');
        console.log(`  Saved to ${filename}`);
    } catch (err) {
        console.error(err);
        res.statusCode = 500;
        res.end(err);
    }
}

async function handleGetSelection(url, req, res) {
    let confirmInFile = url.searchParams.get('confirmInFile');

    try {
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Content-Type', 'text/plain');

        const txt = await text(spawn('wl-paste', ['-pn']).stdout);

        if (confirmInFile) {
            if (confirmInFile.startsWith('file://'))
                confirmInFile = confirmInFile.substring('file://'.length);

            console.log(`  Opening '${confirmInFile}' to check for matches`);

            const fileTxt = await fs.readFile(confirmInFile, 'utf-8');

            if (!fileTxt.includes(txt))
                throw 'File opened in VSCode doesn\'t include selection';
        }

        res.statusCode = 200;
        res.end(txt);
        console.log('  Sent back selection');
    } catch (err) {
        console.error(err);
        res.statusCode = 500;
        res.end(err);
    }
}

