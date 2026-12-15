// Aplica no site compilado os 4 modelos de termo (contrato, ciência, consentimento, imagem).
// Uso: node tools/aplicar-termos.mjs   (roda uma vez; recusa se já aplicado)
import fs from 'node:fs';
const R = (f) => fs.readFileSync(f, 'utf8');
const dir = new URL('./termos/', import.meta.url);
const snip = (n) => R(new URL(n, dir)).replace(/\n$/, '');
const MAIN = 'assets/index-JRt2k9xz.js', CFG = 'assets/Config-4_O4Q5dC.js';
let js = R(MAIN), cfg = R(CFG);
if (js.includes('/*TERMOS*/')) { console.log('Já aplicado.'); process.exit(0); }
const once = (s, a, b, nome) => {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error(`${nome}: âncora encontrada ${n}x (esperado 1)`);
  return s.replace(a, () => b);
};
const range = (s, ini, fim, novo, nome) => {
  const i = s.indexOf(ini), j = s.indexOf(fim, i);
  if (i < 0 || j < 0 || s.indexOf(ini, i + 1) >= 0) throw new Error(`${nome}: âncoras inválidas`);
  return s.slice(0, i) + novo + s.slice(j);
};
// 1) registro dos modelos + renderização
js = once(js, 'function uh(e,t){return String(e||``).replace(/\\{(cliente|cpf|procedimento|data|clinica)\\}/g,(e,n)=>(t[n]??``)||`[${n}]`)}', snip('registry.js'), 'uh');
js = once(js, 'return uh(e.body,{cliente:e.signerName', 'return uh(e.body,{...ansVars(e.templateKey,e.answers),cliente:e.signerName', 'dh');
// 2) PDF com várias páginas
js = range(js, 'function _h(e,t,n,r,i){', 'async function vh(e,t,n){', snip('pdf.js'), 'pdf');
// 3) criar termo (com escolha de modelo) e assinar na clínica
js = range(js, 'function Eh({client:e,init:t,cfg:n,shop:r,onClose:i,onCreated:a}){', 'var Oh=10485760', snip('eh_dh.js'), 'eh_dh');
// 4) página pública de assinatura
js = range(js, 'function bg(){', 'var xg=(e,t)=>', snip('bg.js'), 'bg');
// 5) chamadas ao banco
js = once(js, 'p_barber_id:e.barberId||null,p_validity_days:e.validityDays||7}', 'p_barber_id:e.barberId||null,p_validity_days:e.validityDays||7,p_template:e.template||null}', 'api create');
js = once(js, 'p_prof_signature:t.professionalSignature||null}', 'p_prof_signature:t.professionalSignature||null,p_answers:t.answers||null}', 'api staff');
js = once(js, '`consent_public_sign`,{p_token:e,p_name:t.name,p_cpf:t.cpf,p_signature:t.signature}', '`consent_public_sign`,{p_token:e,p_name:t.name,p_cpf:t.cpf,p_signature:t.signature,p_answers:t.answers||null}', 'api public');
// 6) lista de termos e planilha mostram o modelo
js = once(js, '(0,X.jsx)(`b`,{children:e.procedure}),(0,X.jsx)(`small`,{children:e.status===`assinado`', '(0,X.jsx)(`b`,{children:(TPL[e.templateKey]?TPL[e.templateKey].title+` · `:``)+e.procedure}),(0,X.jsx)(`small`,{children:e.status===`assinado`', 'lista');
js = once(js, 'Procedimento:e.procedure,Situação:', 'Modelo:TPL[e.templateKey]?TPL[e.templateKey].title:`Termo simples`,Procedimento:e.procedure,Situação:', 'xlsx');
// 7) Ajustes: dados da clínica usados no contrato
const campo = (rot, k, dica, ph) => `(0,K.jsx)(u,{label:\`${rot}\`,hint:\`${dica}\`,children:(0,K.jsx)(\`input\`,{value:(j.clinica||{}).${k}||\`\`,placeholder:\`${ph}\`,onChange:e=>M({clinica:{...(j.clinica||{}),${k}:e.target.value}})})}),`;
const extra = campo('Clínica: CNPJ ou CPF', 'doc', 'Aparece no contrato.', '00.000.000/0000-00') + campo('Clínica: endereço', 'endereco', 'Aparece no contrato.', 'Rua, número, bairro, cidade') + campo('Foro (cidade)', 'foro', 'Cláusula 8 do contrato.', 'Ex.: Penha/SC') + campo('Reagendar com antecedência de (horas)', 'horas', 'Cláusula 4 do contrato.', 'Ex.: 24');
cfg = once(cfg, '(0,K.jsx)(u,{label:`Texto do termo`,className:`span-2`', extra + '(0,K.jsx)(u,{label:`Texto do termo simples`,className:`span-2`', 'config');
fs.writeFileSync(MAIN, js); fs.writeFileSync(CFG, cfg);
console.log('OK: termos aplicados.');
