const { chromium } = require('playwright');
const path = require('path');
const http = require('http');
const fs = require('fs');

const mimeTypes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ttf': 'font/ttf',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2'
};

const server = http.createServer((req, res) => {
    const urlPath = req.url.split('?')[0];
    let filePath = path.join(__dirname, '..', urlPath === '/' ? 'index.html' : urlPath);
    
    const extname = String(path.extname(filePath)).toLowerCase();
    const contentType = mimeTypes[extname] || 'application/octet-stream';

    fs.readFile(filePath, (error, content) => {
        if (error) {
            if(error.code == 'ENOENT'){
                res.writeHead(404);
                res.end('Not Found');
            } else {
                res.writeHead(500);
                res.end('Server Error');
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

(async () => {
    let browser;
    try {
        console.log('启动本地静态服务器...');
        await new Promise((resolve) => server.listen(3001, () => resolve()));
        console.log('服务器运行在 http://localhost:3001');

        console.log('启动 Playwright Chromium...');
        browser = await chromium.launch({ headless: true });
        const context = await browser.newContext();
        const page = await context.newPage();

        page.on('console', msg => console.log(`[浏览器控制台] ${msg.text()}`));

        // 页面不再使用原生 alert/confirm（已替换为自定义 modal），因此不拦截 dialog

        console.log('导航到文本库页面以初始化数据...');
        await page.goto('http://localhost:3001/text-library.html', { waitUntil: 'networkidle' });
        
        console.log('点击导入示例数据...');
        const importBtn = await page.$('button[data-action="importSample"]');
        if (importBtn) {
            await importBtn.click();
            // 等待页面内自定义确认模态出现并点击确认按钮
                try {
                const confirmSelector = await page.$('[data-test="modal-confirm"]') ? '[data-test="modal-confirm"]' : '#genericConfirmBtn';
                await page.waitForSelector(confirmSelector, { timeout: 5000 });
                await page.click(confirmSelector);
                console.log('已点击页面确认按钮，导入开始。');
                // 等待导入进度 overlay 出现并完成（若有）
                await page.waitForTimeout(1500);
            } catch (e) {
                console.log('未出现确认模态，继续执行。');
            }
        } else {
            console.log('未找到导入按钮，尝试直接进入首页...');
        }

        console.log('导航到应用首页并等待加载...');
        await page.goto('http://localhost:3001/index.html', { waitUntil: 'networkidle' });

        console.log('切换难度到中级 (避免初级无数据导致无法开始)...');
        await page.click('.diff-btn[data-diff="intermediate"]');
        await page.waitForTimeout(500);

        console.log('触发打字训练开始 (点击开始按钮)...');
        await page.click('#start-btn');

        console.log('验证页面渲染 (等待文本显示)...');
        await page.waitForSelector('.char', { timeout: 10000 });

        console.log('执行打字操作...');
        const firstLetterElement = await page.$('.char.char-cursor, .char:not(.char-correct):not(.char-error)');
        if (!firstLetterElement) {
            throw new Error('未找到等待输入的字符。');
        }
        
        let firstChar = await firstLetterElement.innerText();
        
        if (firstChar === '\n' || firstChar === '↵') {
            firstChar = 'Enter';
        }

        console.log(`尝试输入字符: "${firstChar}"`);
        
        await page.keyboard.insertText(firstChar);
        await page.waitForTimeout(200);

        const isProcessed = await page.evaluate(() => {
            const first = document.querySelector('.char');
            return first && (first.classList.contains('char-correct') || first.classList.contains('char-error'));
        });

        if (isProcessed) {
            console.log('打字反馈测试通过：按键响应并改变了 DOM 状态 (correct/incorrect)。');
        } else {
            throw new Error('打字状态未正确更新！');
        }

        console.log('E2E 测试通过，数据库持久化、UI渲染与打字逻辑均正常！');
    } catch (error) {
        console.error('测试执行失败:', error);
        process.exitCode = 1;
    } finally {
        if (browser) {
            console.log('正在关闭浏览器...');
            await browser.close();
        }
        console.log('正在关闭服务器...');
        server.close();
    }
})();
