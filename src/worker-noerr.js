/**
 * Cloudflare Worker - Official-style Fake Error Pages
这是一个 Cloudflare Worker，用来生成看起来像官方的虚假错误页面，但实际返回的 HTTP 状态码始终是 200。
主要功能
路径行为/固定显示「Catastrophic infrastructure failure」（500 灾难性故障）页面/random随机显示多种官方风格错误页（404、500–527、1000、1001、1015、1020、1101 等）
特点

* 界面高度还原官方 Cloudflare 错误页（图标、布局、字体、颜色、Ray ID、点击显示 IP 等）

* 页面内两个 Cloudflare 相关链接都会跳转到 /random（已在该路径时相当于刷新并重新随机）

* 「Catastrophic」只出现在根路径，不会出现在随机池中
 */

const CSS = `
.container{width:100%}.bg-white{--bg-opacity:1;background-color:#fff;background-color:rgba(255,255,255,var(--bg-opacity))}.bg-center{background-position:50%}.bg-no-repeat{background-repeat:no-repeat}.border-gray-300{--border-opacity:1;border-color:#ebebeb;border-color:rgba(235,235,235,var(--border-opacity))}.rounded{border-radius:.25rem}.border-solid{border-style:solid}.border-0{border-width:0}.border{border-width:1px}.border-t{border-top-width:1px}.cursor-pointer{cursor:pointer}.block{display:block}.inline-block{display:inline-block}.table{display:table}.hidden{display:none}.float-left{float:left}.clearfix:after{content:"";display:table;clear:both}.font-mono{font-family:monaco,courier,monospace}.font-light{font-weight:300}.font-normal{font-weight:400}.font-semibold{font-weight:600}.h-12{height:3rem}.h-20{height:5rem}.text-13{font-size:13px}.text-15{font-size:15px}.text-60{font-size:60px}.text-2xl{font-size:1.5rem}.text-3xl{font-size:1.875rem}.leading-tight{line-height:1.25}.leading-normal{line-height:1.5}.leading-relaxed{line-height:1.625}.leading-1\\.3{line-height:1.3}.my-8{margin-top:2rem;margin-bottom:2rem}.mx-auto{margin-left:auto;margin-right:auto}.mr-2{margin-right:.5rem}.mb-2{margin-bottom:.5rem}.mt-3{margin-top:.75rem}.mb-4{margin-bottom:1rem}.ml-4{margin-left:1rem}.mt-6{margin-top:1.5rem}.mb-6{margin-bottom:1.5rem}.mb-8{margin-bottom:2rem}.mb-10{margin-bottom:2.5rem}.ml-10{margin-left:2.5rem}.mb-15{margin-bottom:3.75rem}.-ml-6{margin-left:-1.5rem}.overflow-hidden{overflow:hidden}.p-0{padding:0}.py-2{padding-top:.5rem;padding-bottom:.5rem}.px-4{padding-left:1rem;padding-right:1rem}.py-8{padding-top:2rem;padding-bottom:2rem}.py-10{padding-top:2.5rem;padding-bottom:2.5rem}.py-15{padding-top:3.75rem;padding-bottom:3.75rem}.pr-6{padding-right:1.5rem}.pt-10{padding-top:2.5rem}.absolute{position:absolute}.relative{position:relative}.left-1\\/2{left:50%}.-bottom-4{bottom:-1rem}.resize{resize:both}.text-center{text-align:center}.text-black-dark{--text-opacity:1;color:#404040;color:rgba(64,64,64,var(--text-opacity))}.text-gray-600{--text-opacity:1;color:#999;color:rgba(153,153,153,var(--text-opacity))}.text-red-error{--text-opacity:1;color:#bd2426;color:rgba(189,36,38,var(--text-opacity))}.text-green-success{--text-opacity:1;color:#9bca3e;color:rgba(155,202,62,var(--text-opacity))}.antialiased{-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}.truncate{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.w-12{width:3rem}.w-240{width:60rem}.w-1\\/2{width:50%}.w-1\\/3{width:33.333333%}.w-full{width:100%}.transition{-webkit-transition-property:background-color,border-color,color,fill,stroke,opacity,box-shadow,-webkit-transform;transition-property:background-color,border-color,color,fill,stroke,opacity,box-shadow,-webkit-transform;transition-property:background-color,border-color,color,fill,stroke,opacity,box-shadow,transform;transition-property:background-color,border-color,color,fill,stroke,opacity,box-shadow,transform,-webkit-transform}body,html{--text-opacity:1;color:#404040;color:rgba(64,64,64,var(--text-opacity));-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;font-family:system-ui,-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica Neue,Arial,Noto Sans,sans-serif,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol,Noto Color Emoji;font-size:16px}*,body,html{margin:0;padding:0}*{box-sizing:border-box}a{--text-opacity:1;color:#2f7bbf;color:rgba(47,123,191,var(--text-opacity));text-decoration:none;-webkit-transition-property:all;transition-property:all;-webkit-transition-duration:.15s;transition-duration:.15s;-webkit-transition-timing-function:cubic-bezier(0,0,.2,1);transition-timing-function:cubic-bezier(0,0,.2,1)}a:hover{--text-opacity:1;color:#f68b1f;color:rgba(246,139,31,var(--text-opacity))}img{display:block;width:100%;height:auto}#what-happened-section p{font-size:15px;line-height:1.5}strong{font-weight:600}.bg-gradient-gray{background-image:-webkit-linear-gradient(top,#dedede,#ebebeb 3%,#ebebeb 97%,#dedede)}.cf-error-source:after{position:absolute;--bg-opacity:1;background-color:#fff;background-color:rgba(255,255,255,var(--bg-opacity));width:2.5rem;height:2.5rem;--transform-translate-x:0;--transform-translate-y:0;--transform-rotate:0;--transform-skew-x:0;--transform-skew-y:0;--transform-scale-x:1;--transform-scale-y:1;-webkit-transform:translateX(var(--transform-translate-x)) translateY(var(--transform-translate-y)) rotate(var(--transform-rotate)) skewX(var(--transform-skew-x)) skewY(var(--transform-skew-y)) scaleX(var(--transform-scale-x)) scaleY(var(--transform-scale-y));-ms-transform:translateX(var(--transform-translate-x)) translateY(var(--transform-translate-y)) rotate(var(--transform-rotate)) skewX(var(--transform-skew-x)) skewY(var(--transform-skew-y)) scaleX(var(--transform-scale-x)) scaleY(var(--transform-scale-y));transform:translateX(var(--transform-translate-x)) translateY(var(--transform-translate-y)) rotate(var(--transform-rotate)) skewX(var(--transform-skew-x)) skewY(var(--transform-skew-y)) scaleX(var(--transform-scale-x)) scaleY(var(--transform-scale-y));--transform-rotate:45deg;content:"";bottom:-1.75rem;left:50%;margin-left:-1.25rem;box-shadow:0 0 4px 4px #dedede}@media screen and (max-width:720px){.cf-error-source:after{display:none}}
.cf-icon-browser{background-image:url("data:image/svg+xml;utf8,%3Csvg%20id%3D%22a%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20100%2080.7362%22%3E%3Cpath%20d%3D%22M89.8358.1636H10.1642C4.6398.1636.1614%2C4.6421.1614%2C10.1664v60.4033c0%2C5.5244%2C4.4784%2C10.0028%2C10.0028%2C10.0028h79.6716c5.5244%2C0%2C10.0027-4.4784%2C10.0027-10.0028V10.1664c0-5.5244-4.4784-10.0028-10.0027-10.0028ZM22.8323%2C9.6103c1.9618%2C0%2C3.5522%2C1.5903%2C3.5522%2C3.5521s-1.5904%2C3.5522-3.5522%2C3.5522-3.5521-1.5904-3.5521-3.5522%2C1.5903-3.5521%2C3.5521-3.5521ZM12.8936%2C9.6103c1.9618%2C0%2C3.5522%2C1.5903%2C3.5522%2C3.5521s-1.5904%2C3.5522-3.5522%2C3.5522-3.5521-1.5904-3.5521-3.5522%2C1.5903-3.5521%2C3.5521-3.5521ZM89.8293%2C70.137H9.7312V24.1983h80.0981v45.9387ZM89.8293%2C16.1619H29.8524v-5.999h59.977v5.999Z%22%20style%3D%22fill%3A%20%23999%3B%22/%3E%3C/svg%3E")}
.cf-icon-cloud{background-image:url("data:image/svg+xml;utf8,%3Csvg%20id%3D%22a%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20152%2078.9141%22%3E%3Cpath%20d%3D%22M132.2996%2C77.9927v-.0261c10.5477-.2357%2C19.0305-8.8754%2C19.0305-19.52%2C0-10.7928-8.7161-19.5422-19.4678-19.5422-2.9027%2C0-5.6471.6553-8.1216%2C1.7987C123.3261%2C18.6624%2C105.3419.9198%2C83.202.9198c-17.8255%2C0-32.9539%2C11.5047-38.3939%2C27.4899-3.0292-2.2755-6.7818-3.6403-10.8622-3.6403-10.0098%2C0-18.1243%2C8.1145-18.1243%2C18.1243%2C0%2C1.7331.258%2C3.4033.7122%2C4.9905-.2899-.0168-.5769-.0442-.871-.0442-8.2805%2C0-14.993%2C6.7503-14.993%2C15.0772%2C0%2C8.2795%2C6.6381%2C14.994%2C14.8536%2C15.0701v.0054h.1069c.0109%2C0%2C.0215.0016.0325.0016s.0215-.0016.0325-.0016%22%20style%3D%22fill%3A%20%23999%3B%22/%3E%3C/svg%3E")}
.cf-icon-server{background-image:url("data:image/svg+xml;utf8,%3Csvg%20id%3D%22a%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2095%2075%22%3E%3Cpath%20d%3D%22M94.0103%2C45.0775l-12.9885-38.4986c-1.2828-3.8024-4.8488-6.3624-8.8618-6.3619l-49.91.0065c-3.9995.0005-7.556%2C2.5446-8.8483%2C6.3295L1.0128%2C42.8363c-.3315.971-.501%2C1.9899-.5016%2C3.0159l-.0121%2C19.5737c-.0032%2C5.1667%2C4.1844%2C9.3569%2C9.3513%2C9.3569h75.2994c5.1646%2C0%2C9.3512-4.1866%2C9.3512-9.3512v-17.3649c0-1.0165-.1657-2.0262-.4907-2.9893ZM86.7988%2C65.3097c0%2C1.2909-1.0465%2C2.3374-2.3374%2C2.3374H9.9767c-1.2909%2C0-2.3374-1.0465-2.3374-2.3374v-18.1288c0-1.2909%2C1.0465-2.3374%2C2.3374-2.3374h74.4847c1.2909%2C0%2C2.3374%2C1.0465%2C2.3374%2C2.3374v18.1288Z%22%20style%3D%22fill%3A%20%23999%3B%22/%3E%3Ccircle%20cx%3D%2274.6349%22%20cy%3D%2256.1889%22%20r%3D%224.7318%22%20style%3D%22fill%3A%20%23999%3B%22/%3E%3Ccircle%20cx%3D%2259.1472%22%20cy%3D%2256.1889%22%20r%3D%224.7318%22%20style%3D%22fill%3A%20%23999%3B%22/%3E%3C/svg%3E")}
.cf-icon-ok{background-image:url("data:image/svg+xml;utf8,%3Csvg%20id%3D%22a%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2048%2048%22%3E%3Ccircle%20cx%3D%2224%22%20cy%3D%2224%22%20r%3D%2223.4815%22%20style%3D%22fill%3A%20%239bca3e%3B%22/%3E%3Cpolyline%20points%3D%2217.453%2024.9841%2021.7183%2030.4504%2030.2076%2016.8537%22%20style%3D%22fill%3A%20none%3B%20stroke%3A%20%23fff%3B%20stroke-linecap%3A%20round%3B%20stroke-linejoin%3A%20round%3B%20stroke-width%3A%204px%3B%22/%3E%3C/svg%3E")}
.cf-icon-error{background-image:url("data:image/svg+xml;utf8,%3Csvg%20id%3D%22a%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2047.9145%2047.9641%22%3E%3Ccircle%20cx%3D%2223.9572%22%20cy%3D%2223.982%22%20r%3D%2223.4815%22%20style%3D%22fill%3A%20%23bd2426%3B%22/%3E%3Cline%20x1%3D%2219.0487%22%20y1%3D%2219.0768%22%20x2%3D%2227.8154%22%20y2%3D%2228.8853%22%20style%3D%22fill%3A%20none%3B%20stroke%3A%20%23fff%3B%20stroke-linecap%3A%20round%3B%20stroke-linejoin%3A%20round%3B%20stroke-width%3A%203px%3B%22/%3E%3Cline%20x1%3D%2227.8154%22%20y1%3D%2219.0768%22%20x2%3D%2219.0487%22%20y2%3D%2228.8853%22%20style%3D%22fill%3A%20none%3B%20stroke%3A%20%23fff%3B%20stroke-linecap%3A%20round%3B%20stroke-linejoin%3A%20round%3B%20stroke-width%3A%203px%3B%22/%3E%3C/svg%3E")}
#cf-wrapper .feedback-hidden{display:none}#cf-wrapper .feedback-success{min-height:33px;line-height:33px}#cf-wrapper .cf-button{color:#0051c3;font-size:13px;border-color:#0045a6;-webkit-transition-timing-function:ease;transition-timing-function:ease;-webkit-transition-duration:.2s;transition-duration:.2s;-webkit-transition-property:background-color,border-color,color;transition-property:background-color,border-color,color}#cf-wrapper .cf-button:hover{color:#fff;background-color:#003681}.cf-error-footer .hidden{display:none}.cf-error-footer .cf-footer-ip-reveal-btn{-webkit-appearance:button;-moz-appearance:button;appearance:button;text-decoration:none;background:none;color:inherit;border:none;padding:0;font:inherit;cursor:pointer;color:#0051c3;-webkit-transition:color .15s ease;transition:color .15s ease}.cf-error-footer .cf-footer-ip-reveal-btn:hover{color:#ee730a}.code-label{background-color:#d9d9d9;color:#313131;font-weight:500;border-radius:1.25rem;font-size:.75rem;line-height:1.2;padding:.25rem .5rem;white-space:nowrap;vertical-align:middle}
@media (max-width:639px){.sm\\:block{display:block}.sm\\:hidden{display:none}.sm\\:mb-1{margin-bottom:.25rem}.sm\\:mb-2{margin-bottom:.5rem}.sm\\:py-4{padding-top:1rem;padding-bottom:1rem}.sm\\:px-8{padding-left:2rem;padding-right:2rem}.sm\\:text-left{text-align:left}}
@media (max-width:720px){.md\\:border-gray-400{--border-opacity:1;border-color:#dedede;border-color:rgba(222,222,222,var(--border-opacity))}.md\\:border-solid{border-style:solid}.md\\:border-0{border-width:0}.md\\:border-b{border-bottom-width:1px}.md\\:block{display:block}.md\\:inline-block{display:inline-block}.md\\:hidden{display:none}.md\\:float-none{float:none}.md\\:text-3xl{font-size:1.875rem}.md\\:m-0{margin:0}.md\\:mt-0{margin-top:0}.md\\:mb-2{margin-bottom:.5rem}.md\\:p-0{padding:0}.md\\:py-8{padding-top:2rem;padding-bottom:2rem}.md\\:px-8{padding-left:2rem;padding-right:2rem}.md\\:pr-0{padding-right:0}.md\\:pb-10{padding-bottom:2.5rem}.md\\:top-0{top:0}.md\\:right-0{right:0}.md\\:left-auto{left:auto}.md\\:text-left{text-align:left}.md\\:w-full{width:100%}}
@media (max-width:1023px){.lg\\:text-sm{font-size:.875rem}.lg\\:text-2xl{font-size:1.5rem}.lg\\:text-4xl{font-size:2.25rem}.lg\\:leading-relaxed{line-height:1.625}.lg\\:px-8{padding-left:2rem;padding-right:2rem}.lg\\:pt-6{padding-top:1.5rem}.lg\\:w-full{width:100%}}
`;

// ========== 仅用于 / 的固定页 ==========
const FIXED = {
  title: "Catastrophic infrastructure failure",
  code: "500",
  moreInfoText: "no help at all",
  browser: { location: "You", name: "Browser", status: "error", statusText: "Out of Memory" },
  cloudflare: { location: "Everywhere", name: "Cloudflare", status: "error", statusText: "Error" },
  host: { location: "example.com", name: "Host", status: "error", statusText: "On Fire" },
  errorSource: "cloudflare",
  whatHappened: "<p>There is a catastrophic failure.</p>",
  whatCanIDo: "<p>Please try again in a few years.</p>",
};

// ========== /random 随机池（不含 Catastrophic） ==========
const RANDOM_ERRORS = [
  // --- 常见 4xx / 5xx ---
  {
    title: "Not Found", code: "404",
    browser: { location: "You", name: "Browser", status: "ok", statusText: "Working" },
    cloudflare: { location: "Cloud", name: "Cloudflare", status: "ok", statusText: "Working" },
    host: { location: null, name: "Host", status: "error", statusText: "Error" },
    errorSource: "host",
    whatHappened: "<p>The requested URL was not found on this server.</p>",
    whatCanIDo: "<p>Please check the URL for typing errors and try again.</p>",
  },
  {
    title: "Internal server error", code: "500",
    browser: { location: "You", name: "Browser", status: "ok", statusText: "Working" },
    cloudflare: { location: "Cloud", name: "Cloudflare", status: "ok", statusText: "Working" },
    host: { location: null, name: "Host", status: "error", statusText: "Error" },
    errorSource: "host",
    whatHappened: "<p>There is an internal server error on the origin web server.</p>",
    whatCanIDo: "<p>Please try again in a few minutes.</p>",
  },
  {
    title: "Bad gateway", code: "502",
    browser: { location: "You", name: "Browser", status: "ok", statusText: "Working" },
    cloudflare: { location: "Cloud", name: "Cloudflare", status: "ok", statusText: "Working" },
    host: { location: null, name: "Host", status: "error", statusText: "Error" },
    errorSource: "host",
    whatHappened: "<p>The web server reported a bad gateway error.</p>",
    whatCanIDo: "<p>Please try again in a few minutes.</p>",
  },
  {
    title: "Service unavailable", code: "503",
    browser: { location: "You", name: "Browser", status: "ok", statusText: "Working" },
    cloudflare: { location: "Cloud", name: "Cloudflare", status: "ok", statusText: "Working" },
    host: { location: null, name: "Host", status: "error", statusText: "Error" },
    errorSource: "host",
    whatHappened: "<p>The origin web server is currently unavailable.</p>",
    whatCanIDo: "<p>Please try again in a few minutes.</p>",
  },
  {
    title: "Gateway time-out", code: "504",
    browser: { location: "You", name: "Browser", status: "ok", statusText: "Working" },
    cloudflare: { location: "Cloud", name: "Cloudflare", status: "ok", statusText: "Working" },
    host: { location: null, name: "Host", status: "error", statusText: "Error" },
    errorSource: "host",
    whatHappened: "<p>The origin web server timed out while responding.</p>",
    whatCanIDo: "<p>Please try again in a few minutes.</p>",
  },
  {
    title: "Web server is returning an unknown error", code: "520",
    browser: { location: "You", name: "Browser", status: "ok", statusText: "Working" },
    cloudflare: { location: "Cloud", name: "Cloudflare", status: "ok", statusText: "Working" },
    host: { location: null, name: "Host", status: "error", statusText: "Error" },
    errorSource: "host",
    whatHappened: "<p>There is an unknown connection issue between Cloudflare and the origin web server. As a result, the web page can not be displayed.</p>",
    whatCanIDo: "<p>Please try again in a few minutes.</p>",
  },
  {
    title: "Web server is down", code: "521",
    browser: { location: "You", name: "Browser", status: "ok", statusText: "Working" },
    cloudflare: { location: "Cloud", name: "Cloudflare", status: "ok", statusText: "Working" },
    host: { location: null, name: "Host", status: "error", statusText: "Error" },
    errorSource: "host",
    whatHappened: "<p>The origin web server refused the connection.</p>",
    whatCanIDo: "<p>Please try again in a few minutes.</p>",
  },
  {
    title: "Connection timed out", code: "522",
    browser: { location: "You", name: "Browser", status: "ok", statusText: "Working" },
    cloudflare: { location: "Cloud", name: "Cloudflare", status: "ok", statusText: "Working" },
    host: { location: null, name: "Host", status: "error", statusText: "Error" },
    errorSource: "host",
    whatHappened: "<p>Cloudflare could not establish a connection to the origin web server within the expected time.</p>",
    whatCanIDo: "<p>Please try again in a few minutes.</p>",
  },
  {
    title: "Origin is unreachable", code: "523",
    browser: { location: "You", name: "Browser", status: "ok", statusText: "Working" },
    cloudflare: { location: "Cloud", name: "Cloudflare", status: "ok", statusText: "Working" },
    host: { location: null, name: "Host", status: "error", statusText: "Error" },
    errorSource: "host",
    whatHappened: "<p>Cloudflare could not reach the origin web server.</p>",
    whatCanIDo: "<p>Please try again in a few minutes.</p>",
  },
  {
    title: "A timeout occurred", code: "524",
    browser: { location: "You", name: "Browser", status: "ok", statusText: "Working" },
    cloudflare: { location: "Cloud", name: "Cloudflare", status: "ok", statusText: "Working" },
    host: { location: null, name: "Host", status: "error", statusText: "Error" },
    errorSource: "host",
    whatHappened: "<p>The origin web server took too long to respond.</p>",
    whatCanIDo: "<p>Please try again in a few minutes.</p>",
  },
  {
    title: "SSL handshake failed", code: "525",
    browser: { location: "You", name: "Browser", status: "ok", statusText: "Working" },
    cloudflare: { location: "Cloud", name: "Cloudflare", status: "ok", statusText: "Working" },
    host: { location: null, name: "Host", status: "error", statusText: "Error" },
    errorSource: "host",
    whatHappened: "<p>Cloudflare could not negotiate an SSL/TLS handshake with the origin web server.</p>",
    whatCanIDo: "<p>Please try again in a few minutes.</p>",
  },
  {
    title: "Invalid SSL certificate", code: "526",
    browser: { location: "You", name: "Browser", status: "ok", statusText: "Working" },
    cloudflare: { location: "Cloud", name: "Cloudflare", status: "ok", statusText: "Working" },
    host: { location: null, name: "Host", status: "error", statusText: "Error" },
    errorSource: "host",
    whatHappened: "<p>The origin web server presented an invalid SSL certificate.</p>",
    whatCanIDo: "<p>Please try again in a few minutes.</p>",
  },
  {
    title: "Railgun Listener to Origin Error", code: "527",
    browser: { location: "You", name: "Browser", status: "ok", statusText: "Working" },
    cloudflare: { location: "Cloud", name: "Cloudflare", status: "error", statusText: "Error" },
    host: { location: null, name: "Host", status: "ok", statusText: "Working" },
    errorSource: "cloudflare",
    whatHappened: "<p>There was an error connecting to the origin via Railgun.</p>",
    whatCanIDo: "<p>Please try again in a few minutes.</p>",
  },
  // --- Cloudflare 1xxx 风格 ---
  {
    title: "DNS resolution error", code: "1001",
    browser: { location: "You", name: "Browser", status: "ok", statusText: "Working" },
    cloudflare: { location: "Cloud", name: "Cloudflare", status: "error", statusText: "Error" },
    host: { location: null, name: "Host", status: "ok", statusText: "Working" },
    errorSource: "cloudflare",
    whatHappened: "<p>Cloudflare is currently unable to resolve the requested domain. There may be a temporary problem with DNS resolution.</p>",
    whatCanIDo: "<p>Please try again in a few minutes. If you are the site owner, check your DNS configuration.</p>",
  },
  {
    title: "DNS points to prohibited IP", code: "1000",
    browser: { location: "You", name: "Browser", status: "ok", statusText: "Working" },
    cloudflare: { location: "Cloud", name: "Cloudflare", status: "error", statusText: "Error" },
    host: { location: null, name: "Host", status: "ok", statusText: "Working" },
    errorSource: "cloudflare",
    whatHappened: "<p>DNS points to prohibited IP. Cloudflare cannot proxy this request.</p>",
    whatCanIDo: "<p>If you are the site owner, update your DNS records so they do not point to a Cloudflare IP.</p>",
  },
  {
    title: "Unable to resolve", code: "1001",
    browser: { location: "You", name: "Browser", status: "ok", statusText: "Working" },
    cloudflare: { location: "Cloud", name: "Cloudflare", status: "error", statusText: "Error" },
    host: { location: null, name: "Host", status: "ok", statusText: "Working" },
    errorSource: "cloudflare",
    whatHappened: "<p>You've requested a page on a website that is on the Cloudflare network. Cloudflare is currently unable to resolve your requested domain.</p>",
    whatCanIDo: "<p>Please try again in a few minutes.</p>",
  },
  {
    title: "Access denied", code: "1020",
    browser: { location: "You", name: "Browser", status: "error", statusText: "Error" },
    cloudflare: { location: "Cloud", name: "Cloudflare", status: "ok", statusText: "Working" },
    host: { location: null, name: "Host", status: "ok", statusText: "Working" },
    errorSource: "browser",
    whatHappened: "<p>This website is using a security service to protect itself from online attacks. The action you just performed triggered the security solution.</p>",
    whatCanIDo: "<p>Please contact the site owner if you believe this is a false positive.</p>",
  },
  {
    title: "You are being rate limited", code: "1015",
    browser: { location: "You", name: "Browser", status: "error", statusText: "Error" },
    cloudflare: { location: "Cloud", name: "Cloudflare", status: "ok", statusText: "Working" },
    host: { location: null, name: "Host", status: "ok", statusText: "Working" },
    errorSource: "browser",
    whatHappened: "<p>You are being rate limited.</p>",
    whatCanIDo: "<p>Please wait a moment and try again.</p>",
  },
  {
    title: "Origin DNS error", code: "1016",
    browser: { location: "You", name: "Browser", status: "ok", statusText: "Working" },
    cloudflare: { location: "Cloud", name: "Cloudflare", status: "error", statusText: "Error" },
    host: { location: null, name: "Host", status: "error", statusText: "Error" },
    errorSource: "cloudflare",
    whatHappened: "<p>Cloudflare is unable to resolve the origin hostname via DNS.</p>",
    whatCanIDo: "<p>If you are the site owner, check that the origin DNS records are correct.</p>",
  },
  {
    title: "Host Error", code: "1014",
    browser: { location: "You", name: "Browser", status: "ok", statusText: "Working" },
    cloudflare: { location: "Cloud", name: "Cloudflare", status: "ok", statusText: "Working" },
    host: { location: null, name: "Host", status: "error", statusText: "Error" },
    errorSource: "host",
    whatHappened: "<p>A CNAME record points to a Cloudflare-owned IP address, which is not allowed.</p>",
    whatCanIDo: "<p>If you are the site owner, update the CNAME target.</p>",
  },
  {
    title: "Worker threw exception", code: "1101",
    browser: { location: "You", name: "Browser", status: "ok", statusText: "Working" },
    cloudflare: { location: "Cloud", name: "Cloudflare", status: "error", statusText: "Error" },
    host: { location: null, name: "Host", status: "ok", statusText: "Working" },
    errorSource: "cloudflare",
    whatHappened: "<p>A Cloudflare Worker threw an unhandled JavaScript exception.</p>",
    whatCanIDo: "<p>Please try again in a few minutes. If you are the site owner, check Worker logs.</p>",
  },
  {
    title: "Worker exceeded resource limits", code: "1102",
    browser: { location: "You", name: "Browser", status: "ok", statusText: "Working" },
    cloudflare: { location: "Cloud", name: "Cloudflare", status: "error", statusText: "Error" },
    host: { location: null, name: "Host", status: "ok", statusText: "Working" },
    errorSource: "cloudflare",
    whatHappened: "<p>A Cloudflare Worker exceeded CPU time or memory limits.</p>",
    whatCanIDo: "<p>Please try again in a few minutes.</p>",
  },
];

function randomHex(n = 16) {
  const c = "0123456789abcdef";
  let s = "";
  for (let i = 0; i < n; i++) s += c[(Math.random() * 16) | 0];
  return s;
}

function getRayId(req) {
  const r = req.headers.get("cf-ray");
  return r ? r.split("-")[0] : randomHex(16);
}

function getClientIp(req) {
  return req.headers.get("cf-connecting-ip") ||
         req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
         "1.1.1.1";
}

function utcNow() {
  const d = new Date();
  const p = n => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth()+1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())} UTC`;
}

function statusBlock(id, item, domain, errorSource) {
  const isError = item.status === "error";
  const isSource = errorSource === id;
  const color = isError ? "#bd2426" : "#9bca3e";
  const icon = id === "browser" ? "browser" : id === "cloudflare" ? "cloud" : "server";
  const statusIcon = isError ? "error" : "ok";
  const location = item.location ?? domain;
  const nameStyle = item.name === "Cloudflare" ? ' style="color: #2f7bbf;"' : "";

  return `
    <div id="cf-${id}-status" class="${isSource ? "cf-error-source " : ""}relative w-1/3 md:w-full py-15 md:p-0 md:py-8 md:text-left md:border-solid md:border-0 md:border-b md:border-gray-400 overflow-hidden float-left md:float-none text-center">
      <div class="relative mb-10 md:m-0">
        <span class="cf-icon-${icon} block md:hidden h-20 bg-center bg-no-repeat"></span>
        <span class="cf-icon-${statusIcon} w-12 h-12 absolute left-1/2 md:left-auto md:right-0 md:top-0 -ml-6 -bottom-4"></span>
      </div>
      <span class="md:block w-full truncate">${location}</span>
      <h3 class="md:inline-block mt-3 md:mt-0 text-2xl text-gray-600 font-light leading-1.3"${nameStyle}>${item.name}</h3>
      <span class="leading-1.3 text-2xl" style="color: ${color}">${item.statusText}</span>
    </div>`;
}

function renderPage(cfg, domain, rayId, clientIp) {
  // 所有 Cloudflare 相关链接都指向 /random
  const moreInfo = cfg.moreInfoText
    ? `Visit <a href="/random">cloudflare.com</a> for ${cfg.moreInfoText}.`
    : `Visit <a href="/random">cloudflare.com</a> for more information.`;

  const host = { ...cfg.host, location: cfg.host.location ?? domain };

  return `<!DOCTYPE html>
<!--[if lt IE 7]> <html class="no-js ie6 oldie" lang="en-US"> <![endif]-->
<!--[if IE 7]>    <html class="no-js ie7 oldie" lang="en-US"> <![endif]-->
<!--[if IE 8]>    <html class="no-js ie8 oldie" lang="en-US"> <![endif]-->
<!--[if gt IE 8]><!--> <html class="no-js" lang="en-US"> <!--<![endif]-->
<head>
<title>${cfg.code}: ${cfg.title}</title>
<meta charset="UTF-8">
<meta http-equiv="X-UA-Compatible" content="IE=Edge">
<meta name="robots" content="noindex, nofollow">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>${CSS}</style>
</head>
<body>
<div id="cf-wrapper">
  <div id="cf-error-details" class="p-0">
    <header class="mx-auto pt-10 lg:pt-6 lg:px-8 w-240 lg:w-full mb-8">
      <h1 class="inline-block sm:block sm:mb-2 font-light text-60 lg:text-4xl text-black-dark leading-tight mr-2">
        <span class="inline-block">${cfg.title}</span>
        <span class="code-label">Error code ${cfg.code}</span>
      </h1>
      <div>${moreInfo}</div>
      <div class="mt-3">${utcNow()}</div>
    </header>
    <div class="my-8 bg-gradient-gray">
      <div class="w-240 lg:w-full mx-auto">
        <div class="clearfix md:px-8">
          ${statusBlock("browser", cfg.browser, domain, cfg.errorSource)}
          ${statusBlock("cloudflare", cfg.cloudflare, domain, cfg.errorSource)}
          ${statusBlock("host", host, domain, cfg.errorSource)}
        </div>
      </div>
    </div>
    <div class="w-240 lg:w-full mx-auto mb-8 lg:px-8">
      <div class="clearfix">
        <div class="w-1/2 md:w-full float-left pr-6 md:pb-10 md:pr-0 leading-relaxed">
          <h2 class="text-3xl font-normal leading-1.3 mb-4">What happened?</h2>
          ${cfg.whatHappened}
        </div>
        <div class="w-1/2 md:w-full float-left leading-relaxed">
          <h2 class="text-3xl font-normal leading-1.3 mb-4">What can I do?</h2>
          ${cfg.whatCanIDo}
        </div>
      </div>
    </div>
    <div class="cf-error-footer cf-wrapper w-240 lg:w-full py-10 sm:py-4 sm:px-8 mx-auto text-center sm:text-left border-solid border-0 border-t border-gray-300">
      <p class="text-13">
        <span class="cf-footer-item sm:block sm:mb-1">Ray ID: <strong class="font-semibold">${rayId}</strong></span>
        <span class="cf-footer-separator sm:hidden">&bull;</span>
        <span id="cf-footer-item-ip" class="cf-footer-item sm:block sm:mb-1">
          Your IP:
          <button type="button" id="cf-footer-ip-reveal" class="cf-footer-ip-reveal-btn">Click to reveal</button>
          <span class="hidden" id="cf-footer-ip">${clientIp}</span>
          <span class="cf-footer-separator sm:hidden">&bull;</span>
        </span>
        <span class="cf-footer-item sm:block sm:mb-1"><span>Performance &amp; security by</span> <a href="/random" id="brand_link">Cloudflare</a></span>
      </p>
    </div>
  </div>
</div>
<script>(function(){function d(){var b=a.getElementById("cf-footer-item-ip"),c=a.getElementById("cf-footer-ip-reveal");b&&"classList"in b&&(b.classList.remove("hidden"),c.addEventListener("click",function(){c.classList.add("hidden");a.getElementById("cf-footer-ip").classList.remove("hidden")}))}var a=document;document.addEventListener&&a.addEventListener("DOMContentLoaded",d)})();</script>
</body>
</html>`;
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    const domain = url.hostname;
    const rayId = getRayId(request);
    const clientIp = getClientIp(request);

    let cfg;
    if (path === "/random") {
      cfg = RANDOM_ERRORS[(Math.random() * RANDOM_ERRORS.length) | 0];
    } else {
      cfg = FIXED;
    }

    const html = renderPage(cfg, domain, rayId, clientIp);

    return new Response(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=UTF-8",
        "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    });
  },
};