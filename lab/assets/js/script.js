// 全局变量
let answers = {};

// 开始测试
function startTest() {
    document.getElementById('home-page').classList.remove('active');
    document.getElementById('test-page').classList.add('active');
    answers = {};
    renderAllQuestions();
    updateProgress();
}

// 渲染所有题目
function renderAllQuestions() {
    const questionList = document.getElementById('question-list');
    questionList.innerHTML = '';
    
    questions.forEach((question, index) => {
        const questionCard = document.createElement('div');
        questionCard.className = 'question-card';
        questionCard.innerHTML = `
            <div class="question-header">
                <span class="question-number">第 ${index + 1} 题</span>
                <span class="question-dim">${question.dim === 'special' ? '隐藏彩蛋' : (typeof dimensionMeta !== 'undefined' && dimensionMeta[question.dim] ? dimensionMeta[question.dim].name : '综合维度')}</span>
            </div>
            <div class="question-text">${question.text}</div>
            <div class="options">
                ${question.options.map((option, optIndex) => `
                    <label class="option">
                        <input type="radio" name="q${question.id}" value="${optIndex}" 
                               onchange="handleAnswer(${question.id}, ${optIndex})">
                        <span class="option-label">${String.fromCharCode(65 + optIndex)}</span>
                        <span class="option-text">${option.text}</span>
                    </label>
                `).join('')}
            </div>
        `;
        questionList.appendChild(questionCard);
    });
    
    document.getElementById('total-questions').textContent = questions.length;
}

// 处理答案
function handleAnswer(questionId, optionIndex) {
    const question = questions.find(q => q.id === questionId);
    answers[questionId] = {
        option: optionIndex,
        ...question.options[optionIndex]
    };
    updateProgress();
}

// 更新进度
function updateProgress() {
    const total = questions.length;
    const answered = Object.keys(answers).length;
    const percent = (answered / total) * 100;
    
    document.getElementById('progress').style.width = percent + '%';
    document.getElementById('current-question').textContent = answered;
    
    const submitBtn = document.getElementById('submit-btn');
    const hint = document.getElementById('test-hint');
    
    if (answered === total) {
        submitBtn.disabled = false;
        hint.textContent = '太好了！现在可以提交查看结果了';
    } else {
        submitBtn.disabled = true;
        hint.textContent = `还有 ${total - answered} 道题未完成`;
    }
}

// 返回首页
function backToHome() {
    document.getElementById('test-page').classList.remove('active');
    document.getElementById('home-page').classList.add('active');
}

// 6 维用户向量 [DR, IN, WK, VF, AT, TM]，0–100（由每维题目均分 1–3 映射）
const RBTI_MAX_VECTOR_DIST = Math.sqrt(dimensionOrder.length * 100 * 100);
const RBTI_MIN_MATCH_PERCENT = 52;

function buildUserVector() {
    const buckets = {};
    dimensionOrder.forEach((d) => {
        buckets[d] = { sum: 0, count: 0 };
    });
    Object.keys(answers).forEach((qId) => {
        const q = questions.find((x) => x.id === Number(qId));
        if (!q || q.dim === 'special') return;
        const ans = answers[qId];
        const v = ans.value;
        if (typeof v !== 'number' || v < 1) return;
        if (!buckets[q.dim]) return;
        buckets[q.dim].sum += v;
        buckets[q.dim].count += 1;
    });
    return dimensionOrder.map((dim) => {
        const b = buckets[dim];
        if (b.count === 0) return 50;
        const avg = b.sum / b.count;
        return Math.round(((avg - 1) / 2) * 100);
    });
}

function vectorDistance(a, b) {
    let s = 0;
    for (let i = 0; i < a.length; i++) {
        s += (a[i] - b[i]) ** 2;
    }
    return Math.sqrt(s);
}

function matchPersonalityByVector(userVec) {
    let best = NORMAL_TYPES[0];
    let bestDist = Infinity;
    for (const t of NORMAL_TYPES) {
        const d = vectorDistance(userVec, t.vector);
        if (d < bestDist) {
            bestDist = d;
            best = t;
        }
    }
    const matchRate = Math.round(100 * (1 - bestDist / RBTI_MAX_VECTOR_DIST));
    return {
        code: best.code,
        matchRate: Math.min(99, Math.max(0, matchRate)),
        distance: bestDist
    };
}

function buildProfileFromVector(userVec) {
    const profile = {};
    dimensionOrder.forEach((dim, i) => {
        const meta = dimensionMeta[dim];
        if (!meta) return;
        const v = userVec[i];
        profile[dim] = v < 42 ? meta.poles[0] : v > 58 ? meta.poles[1] : '均衡';
    });
    return profile;
}

// 计算结果（按题目 dim 聚合 + 与 NORMAL_TYPES 向量最近邻；隐藏题用 trigger）
function calculateResult() {
    let hasDrunk = false;
    let hasDead = false;
    Object.values(answers).forEach((a) => {
        if (a.trigger === 'DRUNK') hasDrunk = true;
        if (a.trigger === 'DEAD') hasDead = true;
    });
    if (hasDead) {
        return { type: 'DEAD', scores: { trigger: 'DEAD' }, matchRate: 100, profile: {} };
    }
    if (hasDrunk) {
        return { type: 'DRUNK', scores: { trigger: 'DRUNK' }, matchRate: 100, profile: {} };
    }

    const userVec = buildUserVector();
    const profile = buildProfileFromVector(userVec);

    const scores = {
        vector: userVec,
        vectorLabels: dimensionOrder.slice()
    };

    // GHOST 触发判断（不参与向量竞争，靠行为特征识别）
    // 条件：极度独狼（WK<20）+ 时间管理不极端（TM 25-72）+ 研究动机模糊（DR 20-80）
    // 代表"隐形人"：回避团队、时间飘忽、没有强烈的研究方向感
    const wkScore = userVec[2]; // WK: 0=独立, 100=团队
    const tmScore = userVec[5]; // TM: 0=规划, 100=DDL
    const drScore = userVec[0]; // DR: 0=问题导向, 100=方法驱动
    const ghostTriggered = wkScore < 20 && tmScore > 25 && tmScore < 72 && drScore > 20 && drScore < 80;

    const { code, matchRate } = matchPersonalityByVector(userVec);

    // 若向量匹配到某个具体类型且置信度高，优先使用（GHOST 不应覆盖明确结果）
    if (ghostTriggered && matchRate < 70) {
        return { type: 'GHOST', scores, matchRate: 78, profile };
    }

    if (matchRate < RBTI_MIN_MATCH_PERCENT) {
        return { type: 'HHHH', scores, matchRate, profile };
    }

    return { type: code, scores, matchRate, profile };
}

// 提交测试
function submitTest() {
    const result = calculateResult();
    showResult(result);
}

// 显示结果
function showResult(result) {
    const personality = personalities[result.type];
    
    document.getElementById('test-page').classList.remove('active');
    document.getElementById('result-page').classList.add('active');
    
    // 加载对应的动物图片
    const posterBox = document.getElementById('posterBox');
    const posterImage = document.getElementById('posterImage');
    const imagePath = `./assets/images/${result.type}.webp`;
    
    // 尝试加载图片
    posterImage.onload = function() {
        posterBox.classList.remove('no-image');
    };
    posterImage.onerror = function() {
        // 图片加载失败，隐藏图片
        posterBox.classList.add('no-image');
        console.warn(`图片加载失败: ${imagePath}`);
    };
    if(location.protocol==='file:'){let file=document.createElement('script');file.src='./assets/images/'+result.type+'.js';document.body.appendChild(file)}else posterImage.src = imagePath;
    posterImage.alt = `${result.type} - ${personality.name}`;
    
    // 显示结果
    document.getElementById('result-type').textContent = result.type;
    document.getElementById('result-name').textContent = personality.name;
    document.getElementById('match-badge').innerHTML = `
        <span>🎯</span>
        <span>匹配度 ${result.matchRate}%</span>
    `;
    document.getElementById('poster-caption').textContent = personality.intro || '你的科研人格已生成';
    
    // 显示标签
    const tagsContainer = document.getElementById('result-tags');
    tagsContainer.innerHTML = '';
    personality.tags.forEach(tag => {
        const tagElement = document.createElement('span');
        tagElement.className = 'tag';
        tagElement.textContent = tag;
        tagsContainer.appendChild(tagElement);
    });
    
    // 显示描述
    document.getElementById('result-description').textContent = personality.description;
    
    // 显示特征
    const traitsContainer = document.getElementById('result-traits');
    traitsContainer.innerHTML = '';
    Object.entries(personality.traits).forEach(([key, value]) => {
        const traitElement = document.createElement('div');
        traitElement.className = 'trait-item';
        traitElement.innerHTML = `
            <div class="trait-item-top">
                <span class="trait-label">${key}</span>
                <span class="trait-value">${value}</span>
            </div>
            <div class="trait-bar">
                <div class="trait-fill" style="width: ${getTraitWidth(value)}%"></div>
            </div>
        `;
        traitsContainer.appendChild(traitElement);
    });
    
    // 显示优势
    if (personality.strengths) {
        const strengthsContainer = document.getElementById('result-strengths');
        strengthsContainer.innerHTML = '';
        personality.strengths.forEach(strength => {
            const li = document.createElement('li');
            li.textContent = strength;
            strengthsContainer.appendChild(li);
        });
    }
    
    // 显示劣势
    if (personality.weaknesses) {
        const weaknessesContainer = document.getElementById('result-weaknesses');
        weaknessesContainer.innerHTML = '';
        personality.weaknesses.forEach(weakness => {
            const li = document.createElement('li');
            li.textContent = weakness;
            weaknessesContainer.appendChild(li);
        });
    }
    
    // 显示建议
    if (personality.advice) {
        document.getElementById('result-advice').textContent = personality.advice;
    }
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 获取特征条宽度
function getTraitWidth(value) {
    const widthMap = {
        '强': 90, '问题导向': 85, '颠覆式创新': 90,
        '中': 60, '渐进式改进': 70, '独立作战': 75,
        '弱': 30, '方法驱动': 40, '团队协作': 80,
        '实验验证': 85, '理论推导': 75,
        '严谨保守': 70, '大胆激进': 85,
        '提前规划': 80, 'DDL战士': 60,
        '随缘': 50, '看心情': 50, '看酒量': 50, '看状态': 50,
        '无': 0, '？？？': 50
    };
    return widthMap[value] || 60;
}

// 生成结果卡片图片
function generateResultImage(type, personality, matchRate) {
    const canvas = document.getElementById('result-canvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = 800;
    canvas.height = 1000;
    
    // 背景渐变
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#1a1a1a');
    gradient.addColorStop(1, '#2d2d2d');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 装饰圆圈
    ctx.fillStyle = 'rgba(255, 107, 107, 0.1)';
    ctx.beginPath();
    ctx.arc(150, 150, 200, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = 'rgba(78, 205, 196, 0.1)';
    ctx.beginPath();
    ctx.arc(650, 800, 250, 0, Math.PI * 2);
    ctx.fill();
    
    // 标题
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.font = 'bold 28px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('你的科研人格类型是：', canvas.width / 2, 80);
    
    // Emoji图标
    ctx.font = '180px Arial';
    ctx.fillText(personality.icon, canvas.width / 2, 280);
    
    // 人格类型
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 72px -apple-system, sans-serif';
    ctx.fillText(type, canvas.width / 2, 380);
    
    // 人格名称
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.font = 'bold 48px -apple-system, sans-serif';
    ctx.fillText(personality.name, canvas.width / 2, 450);
    
    // 匹配度
    ctx.fillStyle = 'rgba(78, 205, 196, 0.9)';
    ctx.font = 'bold 24px -apple-system, sans-serif';
    ctx.fillText(`匹配度 ${matchRate}%`, canvas.width / 2, 500);
    
    // 标签
    const tags = personality.tags;
    const tagY = 560;
    const tagSpacing = 20;
    const tagHeight = 40;
    
    ctx.font = 'bold 22px -apple-system, sans-serif';
    let totalWidth = 0;
    const tagWidths = tags.map(tag => {
        const width = ctx.measureText(tag).width + 40;
        totalWidth += width + tagSpacing;
        return width;
    });
    totalWidth -= tagSpacing;
    
    let currentX = (canvas.width - totalWidth) / 2;
    tags.forEach((tag, index) => {
        const width = tagWidths[index];
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(currentX, tagY, width, tagHeight, 20);
        ctx.fill();
        ctx.stroke();
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.textAlign = 'center';
        ctx.fillText(tag, currentX + width / 2, tagY + 28);
        
        currentX += width + tagSpacing;
    });
    
    // 描述文字
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.font = '24px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    
    const description = personality.description;
    const maxWidth = 700;
    const lineHeight = 38;
    let y = 660;
    
    const words = description.split('');
    let line = '';
    const lines = [];
    
    for (let i = 0; i < words.length; i++) {
        const testLine = line + words[i];
        const metrics = ctx.measureText(testLine);
        
        if (metrics.width > maxWidth && line !== '') {
            lines.push(line);
            line = words[i];
        } else {
            line = testLine;
        }
    }
    lines.push(line);
    
    lines.slice(0, 4).forEach(line => {
        ctx.fillText(line, canvas.width / 2, y);
        y += lineHeight;
    });
    
    // 底部信息
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.font = 'bold 20px -apple-system, sans-serif';
    ctx.fillText('RBTI科研人格测试', canvas.width / 2, 920);
    
    ctx.font = '18px -apple-system, sans-serif';
    ctx.fillText('Research Behavioral Type Indicator', canvas.width / 2, 950);
}

// 下载图片
function downloadImage() {
    const resultCard = document.querySelector('.result-card');
    const personalityType = document.getElementById('result-type').textContent;
    
    // 显示加载提示
    const downloadBtn = document.querySelector('.share-section .btn-primary');
    const originalText = downloadBtn.innerHTML;
    downloadBtn.innerHTML = '<span>⏳</span> 生成中...';
    downloadBtn.disabled = true;
    
    // 使用 html2canvas 生成截图
    // 注意：需要在 HTML 中引入 html2canvas 库
    if (typeof html2canvas !== 'undefined') {
        html2canvas(resultCard, {
            backgroundColor: '#ffffff',
            scale: 2, // 提高清晰度
            logging: false,
            useCORS: true
        }).then(canvas => {
            canvas.toBlob(blob => {
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.download = `RBTI-${personalityType}-结果.png`;
                link.href = url;
                link.click();
                URL.revokeObjectURL(url);
                
                // 恢复按钮
                downloadBtn.innerHTML = originalText;
                downloadBtn.disabled = false;
            });
        }).catch(err => {
            console.error('生成图片失败:', err);
            alert('图片生成失败，请稍后重试');
            downloadBtn.innerHTML = originalText;
            downloadBtn.disabled = false;
        });
    } else {
        // 降级方案：直接下载人格图片
        const posterImage = document.getElementById('posterImage');
        if (posterImage.src && !posterImage.src.includes('data:')) {
            fetch(posterImage.src)
                .then(res => res.blob())
                .then(blob => {
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.download = `RBTI-${personalityType}.png`;
                    link.href = url;
                    link.click();
                    URL.revokeObjectURL(url);
                    
                    downloadBtn.innerHTML = originalText;
                    downloadBtn.disabled = false;
                })
                .catch(err => {
                    console.error('下载失败:', err);
                    alert('图片下载失败，请稍后重试');
                    downloadBtn.innerHTML = originalText;
                    downloadBtn.disabled = false;
                });
        } else {
            alert('图片未加载，无法下载');
            downloadBtn.innerHTML = originalText;
            downloadBtn.disabled = false;
        }
    }
}


// 分享结果
function shareResult() {
    const personalityType = document.getElementById('result-type').textContent;
    const personalityName = document.getElementById('result-name').textContent;
    const text = `我在RBTI科研人格测试中是【${personalityType} - ${personalityName}】！快来测测你是什么科研人格吧！`;
    
    if (navigator.share) {
        navigator.share({
            title: 'RBTI科研人格测试',
            text: text,
            url: window.location.href
        }).catch(err => console.log('分享失败', err));
    } else {
        navigator.clipboard.writeText(text + '\n' + window.location.href)
            .then(() => alert('结果已复制到剪贴板！'))
            .catch(() => alert('请手动复制分享'));
    }
}

// 重新测试
function restartTest() {
    document.getElementById('result-page').classList.remove('active');
    document.getElementById('home-page').classList.add('active');
    answers = {};
}
