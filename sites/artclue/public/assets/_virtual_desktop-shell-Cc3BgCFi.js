const a=`<a class="skip" href="#chronology"><span data-i18n="跳到正文">Skip to Content</span></a>

<header class="topbar" id="topbar">
  <div class="topbar-in">
    <a class="mark" href="#top" aria-label="Back to Top" data-i18n-label="回到顶部"><span class="mark-zh" id="mark-zh"></span><span class="mark-en" id="mark-en"></span></a>
    <nav class="index" id="index" aria-label="Sections" data-i18n-label="分区"></nav>
    <div class="tools">
      <a class="app-nav" href="#ios-app">iOS App <span aria-hidden="true">↗</span></a>
      <select class="trad-switch" id="trad-switch" aria-label="Choose an art tradition" data-i18n-label="切换艺术史体系" hidden></select>
      <select id="language-select" class="language-select" aria-label="Language / 语言"><option value="system" data-i18n="跟随浏览器">Browser Default</option><option value="zh-Hans">简体中文</option><option value="en">English</option></select>
      <button class="search-open" id="search-open" aria-haspopup="dialog" aria-controls="search-dialog" data-i18n="搜索">Search</button>
      <button class="menu-open mobile-only" id="menu-open" aria-haspopup="dialog" aria-controls="site-menu"><span data-i18n="目录">Contents</span></button>
      <button class="icon-btn" id="theme-btn" aria-label="Change Appearance" data-i18n-label="切换主题"></button>
    </div>
  </div>
  <div class="progress" id="progress"></div>
</header>

<main id="top">
  <!-- 序厅：浮空画海 -->
  <section class="hero" id="hero" aria-label="Gallery — Floating Artworks" data-i18n-label="序厅：浮空画海">
    <div class="hero-stars" id="hero-stars" aria-hidden="true"></div>
    <div class="hero-stage" id="hero-stage" tabindex="0" role="group" aria-label="Gallery artworks" data-i18n-label="画海作品"></div>
    <div class="hero-copy">
      <p class="kicker" id="hero-kicker">Artclue · Western Art History</p>
      <h1 class="hero-title" id="hero-title">Start with a painting.<br>Discover Western art.</h1>
      <p class="hero-lead" id="hero-lead"></p>
      <div class="hero-actions">
        <a class="hero-start" href="#hall"><span data-i18n="开始看画">Start exploring</span> <span aria-hidden="true">→</span></a>
        <a class="hero-quick" href="#readings" data-i18n="导读">Guides</a>
        <a class="hero-quick" href="#chronology" data-i18n="年表">Timeline</a>
        <a class="hero-quick" href="#places" data-i18n="去哪看">Places</a>
        <span id="hero-help-slot"></span>
      </div>
    </div>
    <button type="button" class="hero-now" id="hero-now" aria-live="polite">
      <span class="now-year" id="now-year"></span>
      <span class="now-work" id="now-work"></span>
      <span class="now-period" id="now-period"></span>
    </button>
    <div class="hero-depth" role="group" aria-label="Gallery viewing distance" data-i18n-label="画海视距">
      <span class="sky-total" id="sky-total"></span>
      <button class="ctrl" id="sky-farther" aria-label="Move farther away" data-i18n-label="拉远视距">−</button>
      <span class="sky-depth-value" id="sky-depth-value">1.0×</span>
      <button class="ctrl" id="sky-nearer" aria-label="Move closer" data-i18n-label="拉近视距">+</button>
    </div>
    <div class="hero-controls">
      <button class="ctrl" id="sky-prev" aria-label="Previous floating artwork" data-i18n-label="上一件悬浮作品">←</button>
      <button class="ctrl" id="sky-play" aria-label="Pause Floating" data-i18n-label="暂停漂浮" aria-pressed="false">Ⅱ</button>
      <button class="ctrl" id="sky-next" aria-label="Next floating artwork" data-i18n-label="下一件悬浮作品">→</button>
    </div>
    <nav class="hero-periods" id="hero-periods" aria-label="Explore floating artworks by period" data-i18n-label="按时期浏览悬浮作品"></nav>
    <div class="hero-mobile-footer mobile-only"><div class="hero-mobile-links"><button id="hero-options-open" aria-haspopup="dialog"><span data-i18n="画海选项">Gallery Options</span></button></div><a class="hero-enter" href="#hall"><span data-i18n="按时期看 ↓">Explore by Period ↓</span></a></div>
  </section>

  <div class="wrap">
    <div class="atlas-subnav" id="atlas-subnav" hidden>
      <div class="seg" id="atlas-view-tabs" role="tablist" aria-label="Context" data-i18n-label="脉络">
        <button type="button" role="tab" data-atlas="hall" aria-selected="true" aria-controls="hall" tabindex="0"></button>
        <button type="button" role="tab" data-atlas="chronology" aria-selected="false" aria-controls="chronology" tabindex="-1"></button>
        <button type="button" role="tab" data-atlas="pendulum" aria-selected="false" aria-controls="pendulum" tabindex="-1"></button>
        <button type="button" role="tab" data-atlas="collection" aria-selected="false" aria-controls="collection" tabindex="-1"></button>
      </div>
    </div>
    <section class="block" id="chronology">
      <header class="block-head" data-section="chronology">
        <div class="block-tools">
          <div class="seg" id="tl-scale-seg" role="radiogroup" aria-label="Time scale" data-i18n-label="时间比例">
            <button type="button" role="radio" id="tl-exp" aria-checked="true" aria-pressed="true" tabindex="0"><span data-i18n="展开比例">Expanded</span></button>
            <button type="button" role="radio" id="tl-real" aria-checked="false" aria-pressed="false" tabindex="-1"><span data-i18n="真实比例">Linear</span></button>
          </div>
        </div>
      </header>
      <div class="panel">
        <div id="timeline-context-controls"></div><div id="timeline-context-status" class="sr-only" role="status"></div>
        <div class="dg-wrap"><svg class="dg" id="tl-svg" role="img" aria-label="Timeline — Historical context, events, key artworks and art periods" data-i18n-label="年表：背景历史、历史大事、代表作品与艺术时期"></svg></div>
        <div class="ev-card band-note" id="band-note" hidden aria-live="polite"></div>
        <div class="ev-nav"><button class="btn" id="ev-prev"><span data-i18n="← 上一件">← Previous artwork</span></button><button class="btn" id="ev-next"><span data-i18n="下一件 →">Next artwork →</span></button><span id="ev-count"></span></div>
        <div class="ev-card" id="ev-card" aria-live="polite" hidden></div>
        <div class="relay-wrap">
          <div class="relay" id="relay"></div>
        </div>
      </div>
    </section>

    <section class="block" id="hall">
      <header class="block-head" data-section="hall">
      </header>
      <nav class="era-nav" aria-label="Period index" data-i18n-label="时期索引"><ol id="era-nav"></ol></nav>
      <div class="hall-body" id="hall-body">
        <div id="hall-readings" class="hall-readings"></div>
        <div class="hall">
          <div class="intro" id="intro"></div>
          <div class="feature" id="feature"></div>
        </div>
        <div class="diagram panel" id="diagram"></div>
        <div class="bridge-row">
          <p class="bridge" id="bridge"></p>
          <div class="nav-btns"><button class="btn" id="prev"><span data-i18n="← 上一个时期">← Previous period</span></button><button class="btn" id="next"><span data-i18n="下一个时期 →">Next period →</span></button></div>
        </div>
      </div>
    </section>

    <section class="block" id="people">
      <header class="block-head" data-section="people">
        <div class="block-tools">
          <div class="seg" id="people-view-tabs" role="tablist" aria-label="View" data-i18n-label="视图">
            <button type="button" role="tab" id="pv-schools" aria-selected="true" aria-controls="pv-schools-box" tabindex="0"><span data-i18n="艺术派系">Art Schools</span></button>
            <button type="button" role="tab" id="pv-life" aria-selected="false" aria-controls="pv-life-box" tabindex="-1"><span data-i18n="生命线">Lifelines</span></button>
            <button type="button" role="tab" id="pv-graph" aria-selected="false" aria-controls="pv-graph-box" tabindex="-1"><span data-i18n="关系图">Connections</span></button>
          </div>
        </div>
      </header>
      <div class="panel">
        <div class="pv" id="pv-schools-box" role="tabpanel" aria-labelledby="pv-schools"></div>
        <div class="pv" id="pv-life-box" role="tabpanel" aria-labelledby="pv-life" hidden>
          <div class="dg-wrap"><svg class="dg life" id="life-svg" role="img" aria-label="Lifelines — One line per person, from birth to death" data-i18n-label="人物生命线：每人一条线，从出生到去世"></svg></div>
          <p class="tl-note" id="life-note" aria-live="polite"></p>
        </div>
        <div class="pv" id="pv-graph-box" role="tabpanel" aria-labelledby="pv-graph" hidden>
          <div class="graph-filters">
            <label><span data-i18n="艺术派系">Art Schools</span><select id="graph-school" aria-label="School in the connections view" data-i18n-label="关系图艺术派系"></select></label>
            <div class="graph-filters-end">
              <label class="graph-outside"><input type="checkbox" id="graph-outside"><span data-i18n="显示跨派系关系">Show connections across schools</span></label>
              <span id="graph-help-slot"></span>
            </div>
          </div>
          <div class="graph-context" id="graph-context" aria-live="polite"></div>
          <div class="graph-legend" id="graph-legend" role="group" aria-label="Visible connection types" data-i18n-label="显示哪些关系"></div>
          <div class="dg-wrap"><svg class="dg graph" id="graph-svg" role="group" aria-label="Connections — Teaching, influence, rivalry, patronage and encounters" data-i18n-label="人物关系图：师承、影响、对手、赞助与相遇"></svg></div>
        </div>
        <div class="who-card" id="who-card" aria-live="polite"></div>
      </div>
    </section>

    <section class="block" id="pendulum">
      <header class="block-head" data-section="pendulum"></header>
      <div class="panel"><div class="chart-scroll"><svg class="dg" id="pend" viewBox="0 0 900 250" role="img" aria-label="Shifting artistic tendencies across periods" data-i18n-label="各时期风格倾向的摆动"></svg></div></div>
    </section>

    <section class="block" id="readings">
      <header class="block-head" data-section="readings"></header>
      <div id="reading-shelf" class="reading-shelf"></div>
      <article id="reading" class="reading" hidden aria-label="Guides" data-i18n-label="导读"></article>
      <article id="video-view" class="video-view" hidden aria-label="Videos" data-i18n-label="视频"></article>
    </section>

    <section class="block" id="collection">
      <header class="block-head" data-section="collection"></header>
      <div class="lt">
        <div class="lt-view" id="lt-view" aria-live="polite"></div>
        <div class="lt-map" id="lt-map" role="group" aria-label="Jump to a period" data-i18n-label="跳到某个时期"></div>
        <div class="lt-reel" id="lt-reel" role="group" aria-label="All artworks, ordered by period" data-i18n-label="全部作品，按时期排列"></div>
      </div>
    </section>
    <section class="block" id="places">
      <header class="block-head" data-section="places"></header>
      <div class="pl">
        <div class="pl-map" id="pl-map"></div>
        <div class="pl-side" id="pl-side" aria-live="polite"></div>
      </div>
      <div class="pl-all" id="pl-countries"></div>
    </section>
  </div>

  <section class="app-promotion" id="ios-app" aria-labelledby="app-promotion-title"></section>
</main>

<footer class="site-foot" id="footer"></footer>



<dialog class="lightbox" id="lightbox" hidden aria-label="Artworks" data-i18n-label="作品">
  <!-- 作品页：左边是一面被射灯照亮的墙（与手机版作品页同一套灯光），右边是展签、看点、资料与相关作品 -->
  <div class="lb-stage" id="lb-stage">
    <div class="lb-lights" aria-hidden="true"><i class="beam"></i><i class="spot"></i><i class="vig"></i></div>
    <img id="lb-img" alt="">
    <div class="lb-none" id="lb-none" hidden></div>
    <button class="lb-arrow prev" id="lb-prev" aria-label="Previous" data-i18n-label="上一件"></button>
    <button class="lb-arrow next" id="lb-next" aria-label="Next" data-i18n-label="下一件"></button>
    <span class="lb-count" id="lb-count"></span>
  </div>
  <aside class="lb-side" id="lb-side">
    <div class="lb-cap" id="lb-cap"></div>
  </aside>
  <div class="lb-toolbar"><button class="lb-close" id="lb-close" aria-label="Previous Detail" data-i18n-label="返回上一处"><span data-i18n="← 返回">← Back</span></button><button class="lb-zoom" id="lb-zoom" aria-pressed="false" hidden><span data-i18n="放大">Zoom In</span></button></div>
</dialog>

`;export{a as default};
