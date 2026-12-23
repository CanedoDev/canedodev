document.addEventListener('DOMContentLoaded',()=>{
 const en=new URL(location.href).searchParams.get('lang')==='en';
 const section=document.querySelector('#sobre-mim');
 section?.classList.toggle('is-english',en);
 if(section)section.lang=en?'en':'pt-BR';
 document.querySelectorAll('#sobre-mim [data-en]').forEach(el=>{if(en)el.textContent=el.dataset.en});
 document.querySelectorAll('#sobre-mim [data-en-alt]').forEach(el=>{if(en)el.alt=el.dataset.enAlt});
});
