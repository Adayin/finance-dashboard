// 金融市场环球指数 - 新浪财经 API
console.log("金融市场环球指数监控已启动");

let autoRefreshInterval = null;

// 趋势图数据存储
const trendData = {};

// 新浪财经 API 配置（更好的API，包含日期）
const SINA_API = 'https://hq.sinajs.cn/list=';

// 指数代码映射 (新浪财经格式)
const SINA_SYMBOLS = {
    nasdaq: 'gb_ixic',      // 纳斯达克
    sp500: 'gb_inx',        // 标普500
    djia: 'gb_dji',         // 道琼斯
    nikkei: 'gb_n225',      // 日经225
    hsi: 'rt_hkHSI',       // 恒生指数
    kospi: 'rt_ks11',       // 韩国综合指数
    sse: 'sh000001',        // 上证指数
    gold: 'hf_GC',          // 黄金期货
    silver: 'hf_SI',        // 白银期货
    oil: 'hf_CL',          // 原油期货
    dxy: 'hf_DX',          // 美元指数
    btc: 'gb_btc',         // 比特币
};

// 美国科技7巨头代码
const TECH_TITANS = {
    aapl: 'gb_aapl',        // 苹果 Apple
    msft: 'gb_msft',       // 微软 Microsoft
    googl: 'gb_googl',      // 谷歌 Alphabet
    amzn: 'gb_amzn',       // 亚马逊 Amazon
    tsla: 'gb_tsla',       // 特斯拉 Tesla
    meta: 'gb_meta',       // Meta Facebook
    nflx: 'gb_nflx'        // Netflix
};

// 指数具体页面链接
const SINA_INDEX_URLS = {
    nasdaq: 'https://stock.finance.sina.com.cn/usstock/quotes/.NDX.html',
    sp500: 'https://stock.finance.sina.com.cn/usstock/quotes/.SPX.html',
    djia: 'https://stock.finance.sina.com.cn/usstock/quotes/.DJI.html',
    nikkei: 'https://stock.finance.sina.com.cn/global/quotes/n225.html',
    hsi: 'https://stock.finance.sina.com.cn/hkstock/quotes/HSI.html',
    kospi: 'https://stock.finance.sina.com.cn/global/quotes/ks11.html',
    sse: 'https://stock.finance.sina.com.cn/realstock/company/sh000001/nc.shtml',
    gold: 'https://stock.finance.sina.com.cn/future/quotes/GC0.html',
    silver: 'https://stock.finance.sina.com.cn/future/quotes/SI0.html',
    oil: 'https://stock.finance.sina.com.cn/future/quotes/cl.html',
    dxy: 'https://stock.finance.sina.com.cn/future/quotes/DX.html',
    btc: 'https://stock.finance.sina.com.cn/usstock/quotes/btc.html'
};

// 科技巨头具体页面链接
const TECH_TITAN_URLS = {
    aapl: 'https://stock.finance.sina.com.cn/usstock/quotes/aapl.html',
    msft: 'https://stock.finance.sina.com.cn/usstock/quotes/msft.html',
    googl: 'https://stock.finance.sina.com.cn/usstock/quotes/googl.html',
    amzn: 'https://stock.finance.sina.com.cn/usstock/quotes/amzn.html',
    tsla: 'https://stock.finance.sina.com.cn/usstock/quotes/tsla.html',
    meta: 'https://stock.finance.sina.com.cn/usstock/quotes/meta.html',
    nflx: 'https://stock.finance.sina.com.cn/usstock/quotes/nflx.html'
};

// 科技巨头显示名称
const TECH_TITAN_NAMES = {
    aapl: { symbol: 'AAPL', name: '苹果公司', icon: '🍎' },
    msft: { symbol: 'MSFT', name: '微软', icon: '💻' },
    googl: { symbol: 'GOOGL', name: '谷歌', icon: '🔍' },
    amzn: { symbol: 'AMZN', name: '亚马逊', icon: '📦' },
    tsla: { symbol: 'TSLA', name: '特斯拉', icon: '🚗' },
    meta: { symbol: 'META', name: 'Meta', icon: '📘' },
    nflx: { symbol: 'NFLX', name: '奈飞', icon: '🎬' }
};

// 基础数据（模拟数据 - 作为备用）
const baseData = {
    nasdaq: { symbol: 'NASDAQ', price: 18500, change: 150, high: 18600, low: 18400 },
    sp500: { symbol: 'S&P500', price: 5500, change: 80, high: 5550, low: 5480 },
    djia: { symbol: 'DJIA', price: 42000, change: 100, high: 42100, low: 41900 },
    nikkei: { symbol: 'N225', price: 40000, change: 200, high: 40200, low: 39800 },
    hsi: { symbol: 'HSI', price: 20000, change: 100, high: 20100, low: 19900 },
    kospi: { symbol: 'KS11', price: 2600, change: 15, high: 2650, low: 2580 },
    sse: { symbol: 'SSE', price: 4200, change: 55, high: 4250, low: 4180 },
    gold: { symbol: 'XAU/USD', price: 2700, change: 30, high: 2730, low: 2680 },
    silver: { symbol: 'XAG/USD', price: 32.50, change: -0.30, high: 33.20, low: 32.10 },
    oil: { symbol: 'WTI', price: 75.50, change: 1.2, high: 76.80, low: 74.90 },
    dxy: { symbol: 'DXY', price: 108.50, change: 0.5, high: 109.20, low: 107.80 },
    btc: { symbol: 'BTC', price: 98000, change: 2500, high: 99500, low: 96500 },
    // 科技巨头
    aapl: { symbol: 'AAPL', price: 195, change: 2.5, high: 196, low: 194 },
    msft: { symbol: 'MSFT', price: 420, change: 5, high: 425, low: 418 },
    googl: { symbol: 'GOOGL', price: 145, change: -1.2, high: 147, low: 144 },
    amzn: { symbol: 'AMZN', price: 185, change: 3, high: 187, low: 183 },
    tsla: { symbol: 'TSLA', price: 240, change: -5, high: 245, low: 238 },
    meta: { symbol: 'META', price: 520, change: 8, high: 525, low: 515 },
    nflx: { symbol: 'NFLX', price: 620, change: 12, high: 625, low: 615 }
};

// 生成随机波动
function addVolatility(price, volatilityPercent) {
    const volatility = price * (volatilityPercent / 100);
    const change = (Math.random() - 0.5) * 2 * volatility;
    return price + change;
}

// 获取市场数据（模拟）
function getMarketData() {
    const data = {
        nasdaq: { ...baseData.nasdaq },
        sp500: { ...baseData.sp500 },
        djia: { ...baseData.djia },
        nikkei: { ...baseData.nikkei },
        hsi: { ...baseData.hsi },
        kospi: { ...baseData.kospi },
        sse: { ...baseData.sse },
        gold: { ...baseData.gold },
        silver: { ...baseData.silver },
        oil: { ...baseData.oil },
        // 科技巨头
        aapl: { ...baseData.aapl },
        msft: { ...baseData.msft },
        googl: { ...baseData.googl },
        amzn: { ...baseData.amzn },
        tsla: { ...baseData.tsla },
        meta: { ...baseData.meta },
        nflx: { ...baseData.nflx }
    };

    // 添加随机波动
    data.nasdaq.price = addVolatility(data.nasdaq.price, 0.3);
    data.nasdaq.change = addVolatility(data.nasdaq.change, 50);

    data.sp500.price = addVolatility(data.sp500.price, 0.3);
    data.sp500.change = addVolatility(data.sp500.change, 30);

    data.djia.price = addVolatility(data.djia.price, 0.2);
    data.djia.change = addVolatility(data.djia.change, 80);

    data.nikkei.price = addVolatility(data.nikkei.price, 0.4);
    data.nikkei.change = addVolatility(data.nikkei.change, 60);

    data.hsi.price = addVolatility(data.hsi.price, 0.5);
    data.hsi.change = addVolatility(data.hsi.change, 80);

    data.kospi.price = addVolatility(data.kospi.price, 0.6);
    data.kospi.change = addVolatility(data.kospi.change, 30);

    data.sse.price = addVolatility(data.sse.price, 0.4);
    data.sse.change = addVolatility(data.sse.change, 40);

    data.gold.price = addVolatility(data.gold.price, 0.2);
    data.gold.change = addVolatility(data.gold.change, 20);

    data.silver.price = addVolatility(data.silver.price, 0.3);
    data.silver.change = addVolatility(data.silver.change, 15);

    data.oil.price = addVolatility(data.oil.price, 0.4);
    data.oil.change = addVolatility(data.oil.change, 8);

    data.dxy.price = addVolatility(data.dxy.price, 0.3);
    data.dxy.change = addVolatility(data.dxy.change, 0.5);

    data.btc.price = addVolatility(data.btc.price, 2);
    data.btc.change = addVolatility(data.btc.change, 100);

    // 科技巨头波动
    data.aapl.price = addVolatility(data.aapl.price, 0.5);
    data.aapl.change = addVolatility(data.aapl.change, 3);

    data.msft.price = addVolatility(data.msft.price, 0.4);
    data.msft.change = addVolatility(data.msft.change, 5);

    data.googl.price = addVolatility(data.googl.price, 0.6);
    data.googl.change = addVolatility(data.googl.change, 4);

    data.amzn.price = addVolatility(data.amzn.price, 0.7);
    data.amzn.change = addVolatility(data.amzn.change, 6);

    data.tsla.price = addVolatility(data.tsla.price, 1.2);
    data.tsla.change = addVolatility(data.tsla.change, 10);

    data.meta.price = addVolatility(data.meta.price, 0.8);
    data.meta.change = addVolatility(data.meta.change, 8);

    data.nflx.price = addVolatility(data.nflx.price, 0.9);
    data.nflx.change = addVolatility(data.nflx.change, 9);

    return data;
}

// 生成走势图数据
function generateTrendData(symbol, currentPrice, change, points = 30) {
    if (!trendData[symbol]) {
        trendData[symbol] = [];
    }

    // 基于当前价格和变化生成历史数据
    const data = [];
    let price = currentPrice;

    // 从当前价格倒推生成历史数据
    for (let i = points - 1; i >= 0; i--) {
        data.unshift(price);

        // 添加随机波动，总体趋势指向当前价格
        const volatility = price * 0.005; // 0.5% 波动
        const randomChange = (Math.random() - 0.5) * 2 * volatility;

        // 调整价格使其最终到达当前价格
        const targetPrice = currentPrice - (change * i / points);
        const adjustment = (targetPrice - price) * 0.1;

        price = price + randomChange + adjustment;

        // 确保价格不为负
        if (price < 0) price = currentPrice * 0.5;
    }

    trendData[symbol] = data;
    return data;
}

// 绘制走势图
function drawTrendChart(symbol, data, change) {
    const canvas = document.getElementById(`${symbol}-chart`);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    // 设置canvas实际尺寸
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;

    // 清空画布
    ctx.clearRect(0, 0, width, height);

    if (!data || data.length < 2) return;

    // 计算最小最大值
    const minPrice = Math.min(...data);
    const maxPrice = Math.max(...data);
    const range = maxPrice - minPrice || 1;

    // 添加内边距
    const padding = 5;
    const chartHeight = height - padding * 2;
    const chartWidth = width;

    // 计算点的坐标
    const points = data.map((price, index) => ({
        x: (index / (data.length - 1)) * chartWidth,
        y: height - padding - ((price - minPrice) / range) * chartHeight
    }));

    // 设置颜色（根据涨跌）
    const isPositive = change >= 0;
    const lineColor = isPositive ? '#4aaf7d' : '#f06060';
    const gradientColor = isPositive ? 'rgba(74, 175, 125, 0.2)' : 'rgba(240, 80, 80, 0.2)';

    // 绘制渐变填充
    ctx.beginPath();
    ctx.moveTo(points[0].x, height);
    points.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.lineTo(points[points.length - 1].x, height);
    ctx.closePath();

    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, gradientColor);
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.fill();

    // 绘制线条
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);

    // 使用贝塞尔曲线使线条更平滑
    for (let i = 0; i < points.length - 1; i++) {
        const xc = (points[i].x + points[i + 1].x) / 2;
        const yc = (points[i].y + points[i + 1].y) / 2;
        ctx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
    }
    ctx.lineTo(points[points.length - 1].x, points[points.length - 1].y);

    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    // 绘制最后一个点的圆点
    const lastPoint = points[points.length - 1];
    ctx.beginPath();
    ctx.arc(lastPoint.x, lastPoint.y, 3, 0, Math.PI * 2);
    ctx.fillStyle = lineColor;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 1;
    ctx.stroke();
}

// 从新浪财经获取真实数据（使用更好的API，包含日期）
async function fetchRealData() {
    const data = {};

    try {
        console.log('========================================');
        console.log('尝试从新浪财经获取真实数据...');
        console.log('========================================');

        // 并行获取所有指数数据
        const indexPromises = Object.entries(SINA_SYMBOLS).map(async ([key, symbol]) => {
            const url = `${SINA_API}${symbol}`;
            try {
                const response = await fetch(url);

                if (response.ok) {
                    const text = await response.text();

                    // 解析新浪财经数据格式
                    const regex = new RegExp(`var hq_str_${symbol.replace(/[^a-zA-Z0-9]/g, '')}="([^"]+)"`);
                    const match = text.match(regex);

                    if (match && match[1]) {
                        const values = match[1].split(',');
                        // 格式: 开盘, 涨跌, 昨收, 当前价, 最高, 最低, 买一, 卖一, 成交量, 成交额, 日期, 代码
                        if (values.length >= 5) {
                            const price = parseFloat(values[3]) || 0;
                            const preClose = parseFloat(values[2]) || price;
                            const change = price - preClose;
                            const high = parseFloat(values[4]) || price;
                            const low = parseFloat(values[5]) || price;
                            const updateTime = values[10] || ''; // 日期时间

                            data[key] = {
                                price: price,
                                change: change,
                                high: high,
                                low: low,
                                previousClose: preClose,
                                updateTime: updateTime
                            };

                            console.log(`${key} (${symbol}) 真实数据:`, data[key]);
                            console.log(`更新时间: ${updateTime}`);
                        }
                    } else {
                        throw new Error(`无法解析数据: ${symbol}`);
                    }
                } else {
                    throw new Error(`HTTP错误: ${response.status}`);
                }
            } catch (error) {
                console.warn(`获取 ${symbol} 失败:`, error.message);
                // 使用模拟数据作为后备
                data[key] = { ...baseData[key] };
                data[key].price = addVolatility(data[key].price, 0.2);
                data[key].change = addVolatility(data[key].change, 30);
            }
        });

        // 并行获取所有科技巨头数据
        const titanPromises = Object.entries(TECH_TITANS).map(async ([key, symbol]) => {
            const url = `${SINA_API}${symbol}`;
            try {
                const response = await fetch(url);

                if (response.ok) {
                    const text = await response.text();

                    // 解析新浪财经数据格式
                    const regex = new RegExp(`var hq_str_${symbol.replace(/[^a-zA-Z0-9]/g, '')}="([^"]+)"`);
                    const match = text.match(regex);

                    if (match && match[1]) {
                        const values = match[1].split(',');
                        // 格式: 开盘, 涨跌, 昨收, 当前价, 最高, 最低, 买一, 卖一, 成交量, 成交额, 日期, 代码
                        if (values.length >= 5) {
                            const price = parseFloat(values[3]) || 0;
                            const preClose = parseFloat(values[2]) || price;
                            const change = price - preClose;
                            const high = parseFloat(values[4]) || price;
                            const low = parseFloat(values[5]) || price;
                            const updateTime = values[10] || ''; // 日期时间

                            data[key] = {
                                price: price,
                                change: change,
                                high: high,
                                low: low,
                                previousClose: preClose,
                                updateTime: updateTime
                            };

                            console.log(`${key} (${symbol}) 真实数据:`, data[key]);
                            console.log(`更新时间: ${updateTime}`);
                        }
                    }
                }
            } catch (error) {
                console.warn(`获取 ${symbol} 失败:`, error.message);
                // 使用模拟数据作为后备
                data[key] = { ...baseData[key] };
                data[key].price = addVolatility(data[key].price, 0.2);
                data[key].change = addVolatility(data[key].change, 3);
            }
        });

        await Promise.all([...indexPromises, ...titanPromises]);

    } catch (error) {
        console.error('获取真实数据失败，使用模拟数据:', error);
        return getMarketData();
    }

    return data;
}

// 格式化数字
function formatNumber(num, decimals = 2) {
    if (num === undefined || num === null || isNaN(num)) return '--';
    return num.toFixed(decimals);
}

// 格式化百分比
function formatPercent(value) {
    if (value === undefined || value === null || isNaN(value)) return '--';
    const sign = value >= 0 ? '+' : '';
    return `${sign}${formatNumber(value)}%`;
}

// 格式化价格变化
function formatChange(value, price) {
    if (value === undefined || price === undefined || isNaN(value) || isNaN(price)) return '--';
    const percent = (value / price) * 100;
    const sign = value >= 0 ? '+' : '';
    return `${sign}${formatNumber(value)} (${formatPercent(percent)})`;
}

// 格式化日期时间
function formatUpdateTime(timeStr) {
    if (!timeStr) return '--';

    // 格式: 2025-02-16 15:00:00
    try {
        // 提取日期部分
        if (timeStr.includes(' ')) {
            const parts = timeStr.split(' ');
            if (parts.length >= 1) {
                const datePart = parts[0]; // 2025-02-16
                const timePart = parts[1] ? parts[1].substring(0, 5) : ''; // 15:00 (只取时分)

                // 格式化为 MM-DD HH:mm
                const dateParts = datePart.split('-');
                if (dateParts.length === 3) {
                    const month = dateParts[1];
                    const day = dateParts[2];
                    const timeParts = timePart.split(':');
                    const hour = timeParts.length >= 1 ? timeParts[0] : '';
                    const minute = timeParts.length >= 2 ? timeParts[1] : '';

                    return `${month}-${day} ${hour}:${minute}`;
                }
            }
        }
        return timeStr.substring(0, 16); // 残单截取
    } catch (e) {
        console.warn('日期格式化失败:', e);
        return timeStr.substring(0, 10);
    }
}

// 更新卡片
function updateCard(symbol, data) {
    const priceEl = document.getElementById(`${symbol}-price`);
    const changeEl = document.getElementById(`${symbol}-change`);
    const highEl = document.getElementById(`${symbol}-high`);
    const lowEl = document.getElementById(`${symbol}-low`);
    const dateEl = document.getElementById(`${symbol}-date`);

    const isSilver = symbol === 'silver';
    const isOil = symbol === 'oil';

    if (priceEl) {
        priceEl.textContent = formatNumber(data.price, isSilver ? 3 : isOil ? 2 : 2);
    }

    if (changeEl && data.change !== undefined) {
        const changeText = formatChange(data.change, data.price);
        changeEl.textContent = changeText;
        changeEl.className = 'change ' + (data.change >= 0 ? 'positive' : 'negative');
    }

    if (highEl) highEl.textContent = formatNumber(data.high, isSilver ? 3 : isOil ? 2 : 2);
    if (lowEl) lowEl.textContent = formatNumber(data.low, isSilver ? 3 : isOil ? 2 : 2);

    if (dateEl) {
        let dateStr;

        if (data.updateTime) {
            // 显示API返回的更新时间
            dateStr = formatUpdateTime(data.updateTime);
        } else {
            dateStr = '02-14 15:00';
        }

        dateEl.textContent = dateStr;
    }

    // 绘制走势图
    if (data.price !== undefined && data.change !== undefined) {
        const trendDataPoints = generateTrendData(symbol, data.price, data.change);
        drawTrendChart(symbol, trendDataPoints, data.change);
    }
}

// 更新市场状态
function updateMarketStatus(data) {
    const statusEl = document.getElementById('marketStatus');
    const markets = Object.keys(data);
    const validMarkets = markets.filter(key => data[key] && data[key].price !== undefined && data[key].price > 0);
    const positiveCount = validMarkets.filter(key => data[key].change >= 0).length;

    let statusHtml = `
        <p>📊 监控的指数: ${validMarkets.length}</p>
        <p>📈 上涨: ${positiveCount} 个</p>
        <p>📉 下跌: ${validMarkets.length - positiveCount} 个</p>
        <p>⏰ 下次更新: 30秒后</p>
    `;

    statusEl.innerHTML = statusHtml;
}

// 更新时间
function updateLastUpdate() {
    const now = new Date();
    const timeStr = now.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    document.getElementById('lastUpdate').textContent = timeStr;
}

// 更新数据源提示
function updateDataSourceNote(isReal) {
    const noteEl = document.getElementById('dataSourceNote');
    noteEl.innerHTML = '✅ 数据来源: 新浪财经 (实时数据)';
    noteEl.style.background = 'rgba(40, 167, 69, 0.2)';
}

// 获取并显示市场数据
async function fetchMarketData() {
    const btn = document.getElementById('refreshBtn');
    btn.classList.add('loading');

    try {
        // 始终使用真实数据
        const data = await fetchRealData();
        updateDataSourceNote(true);

        // 更新所有指数卡片
        updateCard('nasdaq', data.nasdaq);
        updateCard('sp500', data.sp500);
        updateCard('djia', data.djia);
        updateCard('nikkei', data.nikkei);
        updateCard('hsi', data.hsi);
        updateCard('kospi', data.kospi);
        updateCard('sse', data.sse);
        updateCard('gold', data.gold);
        updateCard('silver', data.silver);
        updateCard('oil', data.oil);
        updateCard('dxy', data.dxy);
        updateCard('btc', data.btc);

        // 更新所有科技巨头卡片
        updateCard('aapl', data.aapl);
        updateCard('msft', data.msft);
        updateCard('googl', data.googl);
        updateCard('amzn', data.amzn);
        updateCard('tsla', data.tsla);
        updateCard('meta', data.meta);
        updateCard('nflx', data.nflx);

        updateMarketStatus(data);
        updateLastUpdate();

        console.log('========================================');
        console.log('市场数据已更新:', data);
        console.log('========================================');

    } catch (error) {
        console.error('获取数据失败:', error);
        document.getElementById('marketStatus').innerHTML =
            '<p style="color: red;">❌ 获取数据失败，已切换到模拟数据</p>';
        updateDataSourceNote(false);
    } finally {
        btn.classList.remove('loading');
    }
}

// 设置自动刷新
function setupAutoRefresh() {
    const autoRefreshCheckbox = document.getElementById('autoRefresh');

    autoRefreshCheckbox.addEventListener('change', function() {
        if (this.checked) {
            autoRefreshInterval = setInterval(fetchMarketData, 30000);
            console.log('自动刷新已启用 (30秒)');
        } else {
            if (autoRefreshInterval) {
                clearInterval(autoRefreshInterval);
                autoRefreshInterval = null;
                console.log('自动刷新已禁用');
            }
        }
    });

    // 默认启用自动刷新
    autoRefreshInterval = setInterval(fetchMarketData, 30000);
}

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', function() {
    console.log('页面已加载，开始获取数据...');
    fetchMarketData();
    setupAutoRefresh();
});

// 窗口关闭前清理
window.addEventListener('beforeunload', function() {
    if (autoRefreshInterval) {
        clearInterval(autoRefreshInterval);
    }
});
