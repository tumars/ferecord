// 给演示库准备截图数据，全部经演示 Core 的接口写入；只有过去四周的学习记录与少量单集元信息直接写临时库。
// node seed-demo.mjs [profile|import|radio|mark|known|review|feeds|history]…（不带参数按顺序全做）
import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.env.TIBI_DEMO_DIR || '/tmp/tibi-demo';
const ws = new WebSocket('ws://127.0.0.1:3466');
let seq = 0; const pending = new Map();
ws.onmessage = e => {
  const m = JSON.parse(String(e.data)); const p = pending.get(m.id); if (!p) return;
  pending.delete(m.id); m.error ? p.reject(new Error(`${p.method}: ${m.error.message}`)) : p.resolve(m.result);
};
const call = (method, params = {}) => new Promise((resolve, reject) => { const id = ++seq; pending.set(id, { resolve, reject, method }); ws.send(JSON.stringify({ jsonrpc: '2.0', id, method, params })); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = () => reject(new Error('连不上演示 Core，先运行 demo-core.mts')); });
const steps = process.argv.slice(2);
const want = s => !steps.length || steps.includes(s);
const docs = async () => (await call('documents.list', { limit: 50, shelf: 'all' })).items;
async function sentencesOf(id) {
  const out = [];
  for (const sec of (await call('documents.get', { id })).sections) out.push(...(await call('sections.get', { id: sec.id })).sentences);
  return out;
}

if (want('profile')) {
  // 等于走完首次引导：称呼、常读材料；写入本地演示模型记录使前端显示已连接（实际仍由 demo-model.mts 离线接管，不联网）
  await call('profile.update', { patch: { interests: ['tech', 'news'], assistant_prefs: { nickname: '小满' } } });
  await call('settings.set', { patch: { 'onboarding.done': true } });
  const db = new DatabaseSync(`${dir}/app.db`);
  const now = Date.now();
  db.prepare(`INSERT OR REPLACE INTO providers (id, kind, name, protocol, base_url, auth, tier, model, secret_ref, options, is_default, created_at, updated_at, deleted_at)
    VALUES ('demo-fast', 'llm', 'DeepSeek', 'openai', 'https://api.deepseek.com/v1', 'api_key', 'fast', 'deepseek-chat', NULL, '{}', 1, ?, ?, NULL)`).run(now, now);
  db.prepare(`INSERT OR REPLACE INTO providers (id, kind, name, protocol, base_url, auth, tier, model, secret_ref, options, is_default, created_at, updated_at, deleted_at)
    VALUES ('demo-deep', 'llm', 'DeepSeek', 'openai', 'https://api.deepseek.com/v1', 'api_key', 'deep', 'deepseek-reasoner', NULL, '{}', 1, ?, ?, NULL)`).run(now, now);
  db.close();
}

if (want('import')) {
  // 导入三篇内置示例（技术、新闻与带插图的经典小说），跳过超大整本以保持种子速度
  const picks = new Set(['how-a-compiler-sees-your-code', 'why-cities-are-getting-hotter', 'peter-and-wendy']);
  for (const s of await call('documents.samples')) {
    if (picks.has(s.id) && !s.document_id) await call('documents.import', { source: { type: 'sample', id: s.id } });
  }
  await sleep(5000);
}

if (want('radio')) {
  // 生成一段真实的 11 分钟静音 MP3 与双主持英文播客 VTT 逐字稿，走正式本地音频导入与 AI 导听流水线
  const epTitle = 'Why Small Language Models Are Catching Up';
  if (!(await docs()).some(d => d.title === epTitle)) {
    mkdirSync(dir, { recursive: true });
    const mp3Path = join(dir, 'demo-small-models.mp3');
    const vttPath = join(dir, 'demo-small-models.vtt');
    execFileSync('ffmpeg', [
      '-y', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono',
      '-t', '660', '-q:a', '9', mp3Path,
    ], { stdio: 'ignore' });
    const vtt = `WEBVTT

00:00:00.000 --> 00:00:07.200
<v Maya>Welcome back to Tech Voices Daily. Today we are looking at a trend that surprised even veteran researchers: small language models are catching up fast.

00:00:07.600 --> 00:00:15.800
<v Liam>Right, two years ago everyone assumed you needed a massive cloud cluster just to get reliable reasoning. Now a laptop model handles routine tasks with ease.

00:00:16.400 --> 00:00:25.000
<v Maya>Walk me through what actually changed. Is it just better hardware, or are teams training these compact models in a completely different way?

00:00:25.600 --> 00:00:35.400
<v Liam>It really boils down to two things: cleaner training data and distillation. Instead of feeding a model noisy web text, teams curate sharp examples from stronger models.

00:00:36.000 --> 00:00:45.200
<v Maya>And when you run a model on-device, the first thing users notice is latency. There is no round trip to a distant server, so answers appear almost instantly.

00:00:45.800 --> 00:00:55.500
<v Liam>Exactly. For reading, transcription, or quick lookup, latency is the real bottleneck. Cutting down on waiting time changes how often you actually reach for the tool.

00:00:56.200 --> 00:01:06.000
<v Maya>Of course, there is always a trade-off. A compact model will not match a frontier system on obscure trivia or deep research, and teams need a pragmatic split.

00:01:06.600 --> 00:01:16.800
<v Liam>That is the sweet spot: keep fast, private work local on your machine, and only escalate to a larger cloud model when the problem genuinely calls for it.

00:02:45.000 --> 00:02:56.000
<v Maya>Let us talk about distillation in practical terms. How close can a seven-billion-parameter model get to a flagship system on everyday comprehension?

00:02:56.800 --> 00:03:08.500
<v Liam>On focused benchmarks it is often in the ballpark of ninety percent, while using a fraction of the memory and zero API cost once downloaded.

00:06:00.000 --> 00:06:12.000
<v Maya>That brings us to privacy and offline reliability. When transcripts and notes stay on disk, you can study on a flight without worrying about dropped connections.

00:09:00.000 --> 00:09:12.000
<v Liam>In the end, the best setup is pragmatic rather than ideological: let lightweight local models do the heavy lifting every day, and call the big guns only when needed.
`;
    writeFileSync(vttPath, vtt, 'utf8');
    await call('documents.import', {
      source: { type: 'audio', path: mp3Path, transcript_path: vttPath, title: epTitle },
      shelve: true,
      favorite: true,
    });
    await sleep(3000);
  }
  const ep = (await docs()).find(d => d.title === epTitle);
  if (ep) {
    const db = new DatabaseSync(`${dir}/app.db`);
    const now = Date.now();
    db.prepare(`UPDATE documents SET author = ?, source_type = 'podcast', genre = 'tech', difficulty_cefr = 'B2', duration_ms = 660000, playback_ms = 39000, transcript_source = 'official', progress = 0.24, is_favorite = 1, ai_status = 'done' WHERE id = ?`)
      .run('Tech Voices Daily', ep.id);
    const putAi = (task, output) => {
      db.prepare(`DELETE FROM ai_results WHERE scope = 'document' AND target_id = ? AND task = ?`).run(ep.id, task);
      db.prepare(`INSERT INTO ai_results (id, scope, target_id, task, prompt_version, provider_id, model, output, created_at, updated_at) VALUES (?, 'document', ?, ?, '1', 'demo-fast', 'deepseek-chat', ?, ?, ?)`)
        .run(randomUUID(), ep.id, task, JSON.stringify(output), now, now);
    };
    putAi('summary', '本期由科技主持 Maya 和 Liam 对谈，拆解端侧小语言模型快速追赶大模型的关键原因：更干净的训练数据、知识蒸馏，以及端侧推理在响应延迟与本地隐私上的天然优势。');
    putAi('advice', '语速自然、对话轮次清晰，建议先扫一遍听前关键词，再开盲听听完第一遍；遇到没听清的句子按 V 揭晓或开启单句循环。');
    putAi('chapters', [
      { start_ms: 0, title_zh: '为什么小模型突然追上来了', title_en: 'Why small models caught up', summary: '对比云端大模型与端侧小模型在日常任务上的变化。' },
      { start_ms: 165000, title_zh: '蒸馏与更干净的训练语料', title_en: 'Distillation and cleaner data', summary: '拆解知识蒸馏如何让轻量模型保持高准确度。' },
      { start_ms: 360000, title_zh: '延迟、隐私与离线可用', title_en: 'Latency, privacy, and offline use', summary: '讨论端侧推理在响应速度与数据留在本机上的收益。' },
      { start_ms: 540000, title_zh: '什么时候该用小模型', title_en: 'When small models win', summary: '高频轻量任务放本地，复杂推理再交给云端。' },
    ]);
    putAi('pre_vocab', [
      { text: 'latency', zh: '响应延迟', start_ms: 36000 },
      { text: 'distillation', zh: '知识蒸馏', start_ms: 25600 },
      { text: 'bottleneck', zh: '制约效率的瓶颈', start_ms: 45800 },
      { text: 'pragmatic', zh: '务实的、重实效的', start_ms: 56200 },
    ]);
    putAi('spoken_expressions', [
      { text: 'walk me through', zh: '一步步给我讲讲', start_ms: 16400 },
      { text: 'boils down to', zh: '归根结底在于', start_ms: 25600 },
      { text: 'cut down on', zh: '大幅压低、减少', start_ms: 45800 },
      { text: 'trade-off', zh: '权衡、取舍', start_ms: 56200 },
    ]);
    db.close();
  }
}

if (want('mark')) {
  // 按原句标词：[词, 状态]，0 生词 … 5 掌握、97 已知
  const plan = {
    'How a Compiler Sees Your Code': [['discarded', 0], ['ambiguity', 1], ['consuming', 0], ['explicitly', 2], ['grammatically', 0], ['surface', 3], ['intermediate', 1], ['trivial', 4], ['resolve', 2], ['recover', 3], ['literal', 1], ['grammar', 5], ['token', 97], ['compiler', 97], ['nonsense', 5], ['compatible', 4]],
    'Why Cities Are Getting Hotter': [['absorb', 3], ['vulnerable', 1], ['evaporation', 2], ['pavement', 2], ['dense', 5]],
    'Peter Pan': [['naughty', 0], ['tidying', 1], ['delightful', 2], ['romantic', 3], ['peculiar', 0], ['frightened', 2]],
    'Why Small Language Models Are Catching Up': [['latency', 0], ['distillation', 1], ['bottleneck', 1], ['pragmatic', 0], ['obscure', 2], ['escalate', 1], ['curate', 2]],
  };
  for (const d of await docs()) {
    const words = plan[d.title]; if (!words) continue;
    const sentences = await sentencesOf(d.id);
    for (const [w, status] of words) {
      const s = sentences.find(x => x.tokens.some(t => t.l === w || t.t.toLowerCase() === w));
      if (!s) { console.log('没找到', d.title, w); continue; }
      await call('terms.mark', { text: s.tokens.find(t => t.l === w || t.t.toLowerCase() === w).t, status, sentence_id: s.id });
    }
  }
}

if (want('known')) {
  // 读者认识的词：每篇第一节里较长、还没标过的词标为已知，凑够 42 个
  const seen = new Set(); let n = 0;
  for (const d of await docs()) {
    const sec = await call('sections.get', { id: (await call('documents.get', { id: d.id })).sections[0].id });
    for (const s of sec.sentences) for (const t of s.tokens) {
      if (n >= 42 || t.status !== undefined || t.l.length < 6 || seen.has(t.l)) continue;
      seen.add(t.l); n++;
      await call('terms.mark', { text: t.t, status: 97, sentence_id: s.id });
    }
  }
}

if (want('review')) {
  // 做掉 9 题后暂停，复习页显示「复习做到一半」
  const s = await call('review.start', { limit: 30 });
  for (const q of s.steps.slice(0, 9)) {
    const answer = q.card_type === 'choice' ? { choice: (q.options.find(o => q.context.answer.includes(o.text)) ?? q.options[0]).id }
      : q.card_type === 'cloze' ? { typed: q.context.answer[0] } : { self_rating: 3 };
    await call('review.answer', { session_id: s.session_id, step: q.step, answer, hints: 0, duration_ms: 6000 });
    await call('review.next', { session_id: s.session_id, step: q.step }).catch(() => undefined);
  }
  await call('review.pause', { session_id: s.session_id }).catch(() => undefined);
}

if (want('feeds')) {
  // 内置源加一个科普源；The Conversation 在本机常超时，关掉免得侧栏显示红色错误
  await call('feeds.add', { url: 'https://www.quantamagazine.org/feed/', folder: '科普' }).catch(e => console.log(e.message));
  await call('feeds.update', { id: 'builtin-conversation', enabled: false }).catch(() => undefined);
  console.log(await call('feeds.refresh', { force: true }));
}

if (want('history')) {
  // 过去四周的阅读、复习记录，让统计和复习面板有趋势；今天的复习按九对一错
  const db = new DatabaseSync(`${dir}/app.db`);
  const cards = db.prepare('SELECT id FROM cards').all().map(r => r.id);
  const total = db.prepare('SELECT count(*) AS n FROM terms WHERE status IN (5, 97) AND deleted_at IS NULL').get().n;
  let rnd = 7; const random = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
  const day = d => { const t = new Date(); t.setHours(20, 0, 0, 0); t.setDate(t.getDate() - d); return t; };
  const iso = t => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  const days = []; for (let d = 28; d >= 1; d--) if (random() >= 0.18) days.push(day(d));
  days.forEach((t, i) => {
    const mins = 9 + Math.floor(random() * 26), reviews = 8 + Math.floor(random() * 19), correct = Math.floor(reviews * (0.8 + random() * 0.15));
    const mastered = Math.round(8 + (total - 8) * (i / days.length) ** 0.9);
    db.prepare('INSERT OR REPLACE INTO daily_stats VALUES (?, ?, ?, ?, ?, ?, ?)').run(iso(t), mins * (130 + Math.floor(random() * 50)), mins * 60000, 3 + Math.floor(random() * 10), mastered, reviews, correct);
    for (let k = 0; k < reviews; k++) {
      db.prepare('INSERT INTO review_logs (id, card_id, rating, card_type, correct, reviewed_at, duration_ms) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(randomUUID(), cards[Math.floor(random() * cards.length)], k < correct ? [2, 3, 3, 3, 4][Math.floor(random() * 5)] : 1, ['choice', 'cloze', 'recognize'][k % 3], k < correct ? 1 : 0, t.getTime() + k * 20000, 5000);
    }
  });
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const today = db.prepare('SELECT id FROM review_logs WHERE reviewed_at >= ? ORDER BY reviewed_at').all(start.getTime()).map(r => r.id);
  today.forEach((id, i) => { if (i !== 3) db.prepare('UPDATE review_logs SET correct = 1, rating = 3 WHERE id = ?').run(id); });
  db.prepare('INSERT OR REPLACE INTO daily_stats (date, words_read, reading_ms, new_terms, mastered_total, reviews, review_correct) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(iso(start), 1850, 12 * 60000, 6, total, today.length, Math.max(0, today.length - 1));
  // 让首页继续读卡片优先显示《How a Compiler Sees Your Code》并带自然阅读进度
  db.prepare(`UPDATE documents SET progress = 0.35, last_read_at = ? WHERE title = 'How a Compiler Sees Your Code'`).run(Date.now());
  db.close();
}

console.log('演示数据准备好了'); ws.close(); process.exit(0);
