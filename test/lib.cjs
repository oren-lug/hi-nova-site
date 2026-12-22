const {chromium}=require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
exports.U='http://127.0.0.1:8974/';exports.launch=()=>chromium.launch({channel:'chrome',args:['--use-angle=metal','--ignore-gpu-blocklist']});
exports.sent=[];exports.guard=async(c,api)=>{await c.route(/googletagmanager|google-analytics|railway\.app/,r=>{const q=r.request();if(/railway/.test(q.url())){exports.sent.push([q.url().split('/').pop(),q.postData()]);if(api&&/access-requests/.test(q.url()))return api(r)}r.abort()})};
