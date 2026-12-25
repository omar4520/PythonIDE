const $=id=>document.getElementById(id);
const editor=CodeMirror.fromTextArea($('code'),{mode:'python',theme:'dracula',lineNumbers:true,indentUnit:4,autoCloseBrackets:true,matchBrackets:true,lineWrapping:true,
 extraKeys:{'Ctrl-Enter':run,Tab:c=>c.replaceSelection('    ','end')}});
editor.setValue(`# أهلاً بك في محرر ومُشغّل بايثون!
import random

print("مرحباً بك! تم تشغيل بايثون بنجاح 🐍")
print("-" * 45)
for i in range(1, 4):
    print(f"  خطوة رقم {i}")
print("-" * 45)
otp = "".join(str(random.randint(0, 9)) for _ in range(6))
print(f"رمز التحقق التجريبي: {otp}")
`);
function log(t,c=''){const d=document.createElement('div');d.className=c;d.textContent=t;$('out').appendChild(d);$('out').scrollTop=1e9;}
let py=null,busy=false;
window.readInput=p=>{const v=$('stdin').value;if(v){$('stdin').value='';return v;}return window.prompt(String(p)||'أدخل قيمة')||'';};
async function run(){
  if(!py||busy)return;const code=editor.getValue();if(!code.trim())return;
  busy=true;$('run').disabled=true;$('out').textContent='';const t=performance.now();
  try{const r=await py.runPythonAsync(code);if(r!==undefined)log(String(r));log(`✔ تم التنفيذ في ${((performance.now()-t)/1000).toFixed(3)} ثانية`,'system');}
  catch(e){log(e.message,'error');log('✖ انتهى التنفيذ بوجود خطأ','system');}
  busy=false;$('run').disabled=false;
}
$('run').onclick=run;
$('clear').onclick=()=>{editor.setValue('');editor.focus();};
$('clearOut').onclick=()=>$('out').textContent='';
$('save').onclick=()=>{navigator.share?navigator.share({files:[new File([editor.getValue()],'main.py',{type:'text/plain'})]}).catch(()=>{}):(()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([editor.getValue()]));a.download='main.py';a.click();})();};
(async()=>{try{
  py=await loadPyodide({indexURL:new URL('lib/',location.href).href,stdout:t=>log(t),stderr:t=>log(t,'error')});
  await py.runPythonAsync(`
import builtins
from js import window
builtins.input = lambda prompt="": window.readInput(prompt)
`);
  $('status').textContent='Python 3 جاهز';$('status').style.color='#34d399';$('run').disabled=false;
}catch(e){$('status').textContent='فشل تحميل بايثون';log(e.message,'error');}})();
