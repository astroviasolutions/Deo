/*TERMOS*/
var TPLV=1,TPL={
contrato:{title:`Contrato de prestação de serviços`,clinic:[`doc`,`endereco`,`foro`,`horas`],
cf:[{k:`regiao`,label:`Região(ões)`,req:1},{k:`sessoes`,label:`Nº de aplicações/sessões`,req:1,mode:`numeric`},{k:`prazo`,label:`Prazo`,req:1,ph:`Ex.: 8 semanas`},{k:`inicio`,label:`Início em`,req:1,t:`date`},{k:`valor`,label:`Valor total (R$)`,req:1,ph:`Ex.: 1.200,00`},{k:`pagamento`,label:`Forma de pagamento`,req:1,ph:`Ex.: parcelado em 3x de R$ 400,00`}],
af:[{k:`rg`,label:`RG`,t:`text`},{k:`telefone`,label:`Telefone`,t:`text`,mode:`tel`},{k:`imagem`,label:`Cláusula 7 – Uso de imagem`,t:`opts`,opts:[`Autorizo`,`Não autorizo`],req:1}],
body:`CONTRATO DE PRESTAÇÃO DE SERVIÇOS ESTÉTICOS

CONTRATADA: {clinica}, CNPJ/CPF {clinicadoc}, endereço {clinicaend}.

CONTRATANTE: {cliente}, CPF {cpf}, RG {rg}, telefone {telefone}.

Cláusula 1 – Do procedimento. A CONTRATANTE contrata o procedimento estético de {procedimento}, na(s) região(ões) {regiao}.

Cláusula 2 – Das aplicações. O tratamento compreende {sessoes} aplicação(ões) / sessão(ões), a serem realizadas em {prazo}, com início em {inicio}. A CONTRATANTE declara estar ciente de que o cronograma foi definido de acordo com a necessidade do tratamento.

Cláusula 3 – Do valor e pagamento. O valor total é de R$ {valor}, pago da seguinte forma: {pagamento}.

Cláusula 4 – Do agendamento e das faltas. As sessões devem ser realizadas dentro do prazo da Cláusula 2. Reagendamentos devem ser solicitados com no mínimo {horas} horas de antecedência. Caso a CONTRATANTE não compareça ou não realize as sessões dentro do prazo, as sessões não utilizadas serão consideradas encerradas, sem direito a reembolso, devolução ou crédito do valor pago.

Cláusula 5 – Da ausência de reembolso. A CONTRATANTE declara estar ciente de que, após o início do tratamento, o valor pago não será devolvido, inclusive em caso de desistência.

Cláusula 6 – Dos riscos e resultados. A CONTRATANTE declara que foi informada sobre o procedimento, seus possíveis efeitos (como edema, hematomas, vermelhidão e sensibilidade) e cuidados pós-procedimento, e que o resultado varia de pessoa para pessoa, não havendo garantia de resultado específico. Declara ainda ter informado corretamente seu histórico de saúde, alergias e medicamentos em uso.

Cláusula 7 – Do uso de imagem. {imagem} o uso de fotos do meu tratamento para divulgação da clínica.

Cláusula 8 – Do foro. Fica eleito o foro da comarca de {foro} para resolver eventuais conflitos.

Declaro que li e concordo com todos os termos acima.
Data: {data}`},
ciencia:{title:`Termo de ciência do procedimento`,clinic:[],
cf:[{k:`regiao`,label:`Região`,req:1},{k:`sessoes`,label:`Nº de aplicações/sessões`,req:1,mode:`numeric`},{k:`prazo`,label:`Prazo para realização`,req:1,ph:`Ex.: 8 semanas`},{k:`inicio`,label:`Início em`,req:1,t:`date`}],
af:[],
body:`TERMO DE CIÊNCIA DO PROCEDIMENTO

Clínica: {clinica}
Cliente: {cliente}
CPF: {cpf}
Procedimento contratado: {procedimento}
Região: {regiao}
Número de aplicações/sessões: {sessoes}
Prazo para realização: {prazo}, com início em {inicio}

Declaro que fui informada sobre o procedimento contratado, o número de aplicações e o prazo para realizá-las, e que estou de acordo.

Data: {data}`},
consentimento:{title:`Termo de consentimento informado`,clinic:[],
cf:[{k:`regiao`,label:`Região`,req:1}],
af:[{k:`gestante`,label:`Gestante ou lactante`,t:`check`},{k:`alergias`,label:`Alergias`,t:`checktext`},{k:`pele`,label:`Doença de pele ou autoimune`,t:`checktext`},{k:`medic`,label:`Uso contínuo de medicamentos`,t:`checktext`},{k:`outras`,label:`Outras informações`,t:`checktext`}],
afTitle:`Histórico de saúde (preencha só o que houver)`,
body:`TERMO DE CONSENTIMENTO INFORMADO

Cliente: {cliente}   CPF: {cpf}
Procedimento: {procedimento}   Região: {regiao}

Histórico de saúde (marque se houver):
{gestante}
{alergias}
{pele}
{medic}
{outras}

Declaro que:
1. Recebi explicações sobre o procedimento, sua finalidade, a técnica utilizada e as alternativas existentes, e tive a oportunidade de tirar minhas dúvidas.
2. Estou ciente de que podem ocorrer efeitos temporários, como inchaço, vermelhidão, sensibilidade, hematomas e desconforto no local, e de que outras reações menos comuns também são possíveis.
3. Fui orientada sobre os cuidados antes e depois do procedimento e me comprometo a segui-los, comunicando a clínica em caso de qualquer reação inesperada.
4. Entendo que o resultado varia de pessoa para pessoa e que não há garantia de um resultado específico.
5. As informações sobre minha saúde que preenchi acima são verdadeiras e completas.

Autorizo a realização do procedimento acima descrito.
Data: {data}`},
imagem:{title:`Autorização de uso de imagem`,clinic:[],
cf:[{k:`dataatend`,label:`Atendimento realizado em`,req:1,t:`date`}],
af:[{k:`imagem`,label:`Autorização`,t:`opts`,opts:[`Autorizo`,`Não autorizo`],req:1},{k:`ident`,label:`Identificação (marque o que vale)`,t:`opts`,multi:1,opts:[`Meu rosto pode aparecer`,`Solicito que o rosto seja preservado (imagem sem identificação)`,`Meu nome pode ser citado`]}],
body:`TERMO DE AUTORIZAÇÃO DE USO DE IMAGEM

Eu, {cliente}, CPF {cpf}, {imagem} a clínica {clinica} a utilizar fotografias e vídeos do meu atendimento, antes, durante e/ou depois do procedimento de {procedimento}, realizados em {dataatend}.

Finalidade. A imagem poderá ser usada na divulgação da clínica, como no Instagram, no site, em materiais impressos e em anúncios, sempre de forma ética e respeitosa.

Identificação.
{ident}

Sem remuneração. Esta autorização é gratuita, não gera direito a pagamento nem a desconto, e vale por tempo indeterminado, podendo ser cancelada a qualquer momento por pedido escrito à clínica. Após o cancelamento, a clínica deixará de usar a imagem em novas publicações.

Data: {data}`}};
function uh(e,t){return String(e||``).replace(/\{([a-z0-9]+)\}/g,(e,n)=>{if(!(n in t))return e;let r=t[n];return r||(lh.includes(n)?`[${n}]`:`________`)})}
function ansVars(e,t){let n=TPL[e],r={};return n?(t=t||{},n.af.forEach(e=>{let n=t[e.k];e.t===`text`?r[e.k]=n||``:e.t===`opts`?r[e.k]=e.opts.map(t=>`(${(e.multi?(n||[]).includes(t):n===t)?`X`:` `}) ${t}`).join(e.multi?`
`:`  `):e.t===`check`?r[e.k]=`(${n===`sim`?`X`:` `}) ${e.label}`:r[e.k]=`(${(n||``).trim()?`X`:` `}) ${e.label}: ${(n||``).trim()||`______________`}`}),r):r}
function ansOk(e,t){let n=TPL[e];return!n||n.af.every(e=>!e.req||(e.t===`opts`&&e.multi?(t[e.k]||[]).length:String(t[e.k]||``).trim()))}
var hojeIso=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10),brData=e=>e?String(e).split(`-`).reverse().join(`/`):``;
function tplMap(e,t,n){let r={clinicadoc:n.doc||``,clinicaend:n.endereco||``,foro:n.foro||``,horas:n.horas||``};return e.cf.forEach(e=>{let n=String(t[e.k]||``).trim();r[e.k]=e.t===`date`?brData(n):n}),r}
function tplFill(e,t,n){let r=tplMap(e,t,n);return e.body.replace(/\{([a-z0-9]+)\}/g,(e,t)=>t in r?r[t]||`________`:e)}
function tplMissing(e,t,n,r){if(String(r||``).trim().length<2)return`Informe o procedimento`;for(let n of e.cf)if(n.req&&!String(t[n.k]||``).trim())return`Preencha: ${n.label}`;for(let t of e.clinic)if(!String(n[t]||``).trim())return`Preencha os dados da clínica em Ajustes → Termo de consentimento (CNPJ/CPF, endereço, foro e horas de reagendamento)`;return``}
function Tans({tk:e,a:t,set:n}){let r=TPL[e];return!r||!r.af.length?null:(0,X.jsxs)(`div`,{className:`form-grid mt-sm`,children:[(0,X.jsx)(`p`,{className:`small span-2`,children:(0,X.jsx)(`b`,{children:r.afTitle||`Complete seus dados`})}),r.af.map(e=>e.t===`text`||e.t===`checktext`?(0,X.jsx)($,{label:e.label,required:!!e.req,hint:e.t===`checktext`?`Deixe em branco se não houver`:void 0,className:e.t===`checktext`?`span-2`:void 0,children:(0,X.jsx)(`input`,{value:t[e.k]||``,inputMode:e.mode,onChange:r=>n({...t,[e.k]:r.target.value}),autoComplete:`off`})},e.k):e.t===`check`?(0,X.jsxs)(`label`,{className:`toggle-row span-2`,children:[(0,X.jsx)(`span`,{children:(0,X.jsx)(`b`,{children:e.label})}),(0,X.jsxs)(`span`,{className:`switch`,children:[(0,X.jsx)(`input`,{type:`checkbox`,checked:t[e.k]===`sim`,onChange:r=>n({...t,[e.k]:r.target.checked?`sim`:``})}),(0,X.jsx)(`span`,{})]})]},e.k):e.multi?(0,X.jsxs)(`div`,{className:`span-2`,children:[(0,X.jsx)(`p`,{className:`small`,children:(0,X.jsx)(`b`,{children:e.label})}),e.opts.map(r=>{let i=(t[e.k]||[]).includes(r);return(0,X.jsxs)(`label`,{className:`toggle-row`,children:[(0,X.jsx)(`span`,{children:r}),(0,X.jsxs)(`span`,{className:`switch`,children:[(0,X.jsx)(`input`,{type:`checkbox`,checked:i,onChange:a=>n({...t,[e.k]:a.target.checked?[...t[e.k]||[],r]:(t[e.k]||[]).filter(e=>e!==r)})}),(0,X.jsx)(`span`,{})]})]},r)})]},e.k):(0,X.jsxs)(`div`,{className:`span-2`,children:[(0,X.jsx)(`p`,{className:`small`,children:(0,X.jsxs)(`b`,{children:[e.label,e.req?` *`:``]})}),(0,X.jsx)(`div`,{className:`consent-modes`,children:e.opts.map(r=>(0,X.jsxs)(`label`,{className:G(`consent-mode`,t[e.k]===r&&`on`),children:[(0,X.jsx)(`input`,{type:`radio`,name:`ans-`+e.k,checked:t[e.k]===r,onChange:()=>n({...t,[e.k]:r})}),(0,X.jsx)(`span`,{children:(0,X.jsx)(`b`,{children:r})})]},r))})]},e.k))]})}
