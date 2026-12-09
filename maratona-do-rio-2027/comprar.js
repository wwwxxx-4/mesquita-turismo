// Monte seu pacote da Maratona do Rio 2027 e pague pelo Mercado Pago.
// O valor mostrado aqui é só para o cliente ver; quem calcula de verdade é o /api/maratona.
(function () {
  // preços já com a taxa do pagamento (o servidor confere e manda os mesmos no GET)
  var APTO = 4737;
  var PROVAS = {
    '21k': { nome: 'Meia maratona (21 km)', valor: 937 },
    '42k': { nome: 'Maratona (42 km)', valor: 948 },
    desafio: { nome: 'Desafio (21 km + 42 km)', valor: 1674 },
    acompanhante: { nome: 'Acompanhante, sem prova', valor: 0 }
  };
  var MAX = 10, RESTAM = null, TOTAL_APTOS = 5;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var brl = function (v) { return 'R$ ' + v.toLocaleString('pt-BR'); };
  var form = $('#mr-form');
  if (!form) return;
  var selP = $('#mr-pessoas'), selA = $('#mr-aptos'), lista = $('#mr-lista'), resumo = $('#mr-resumo'), msg = $('#mr-msg'), bt = $('#mr-pagar');
  var provaInicial = (location.hash.match(/prova=(21k|42k|desafio)/) || [])[1] || '21k';

  for (var i = 1; i <= MAX; i++) selP.add(new Option(i + (i === 1 ? ' pessoa' : ' pessoas'), i));
  selP.value = 2;

  function aptos() {
    var n = +selP.value, atual = +selA.value || 0, teto = RESTAM == null ? n : Math.min(n, RESTAM);
    selA.innerHTML = '';
    for (var a = Math.ceil(n / 2); a <= teto; a++) selA.add(new Option(a + (a === 1 ? ' apartamento' : ' apartamentos'), a));
    if (!selA.options.length) selA.add(new Option('sem apartamento para ' + n + ' pessoas', 0));
    selA.value = atual >= Math.ceil(n / 2) && atual <= teto ? atual : selA.options[0].value;
    estoque();
  }
  function estoque() {
    var el = $('#mr-estoque'), n = +selP.value;
    if (!el || RESTAM == null) return;
    if (RESTAM <= 0) {
      el.innerHTML = '<b>Apartamentos esgotados.</b> Chame a gente no WhatsApp para ver outras opções.';
      el.className = 'mr-estoque mr-esgotado'; bt.disabled = true; bt.textContent = 'Esgotado';
      return;
    }
    el.innerHTML = 'Restam <b>' + RESTAM + ' de ' + TOTAL_APTOS + '</b> apartamentos no Petit Rio Hotel.';
    el.className = 'mr-estoque' + (RESTAM <= 2 ? ' mr-poucos' : '');
    var falta = Math.ceil(n / 2) > RESTAM;
    bt.disabled = falta; bt.textContent = falta ? 'Diminua o número de pessoas' : 'Ir para o pagamento';
  }

  function bloco(i) {
    var d = document.createElement('fieldset');
    d.className = 'mr-pessoa';
    var ops = Object.keys(PROVAS).map(function (k) { return '<option value="' + k + '">' + PROVAS[k].nome + (PROVAS[k].valor ? ' · ' + brl(PROVAS[k].valor) : '') + '</option>'; }).join('');
    d.innerHTML =
      '<legend>Pessoa ' + (i + 1) + (i === 0 ? ' (responsável pela compra)' : '') + '</legend>' +
      '<label class="mr-largo">Prova<select name="prova">' + ops + '</select></label>' +
      '<label class="mr-largo">Nome completo<input name="nome" autocomplete="name" required></label>' +
      '<label>Data de nascimento<input name="nascimento" type="date" required></label>' +
      '<label>CPF<input name="cpf" inputmode="numeric" placeholder="000.000.000-00" required></label>' +
      '<label>Telefone com DDD<input name="telefone" type="tel" inputmode="tel" placeholder="(11) 99999-9999"></label>' +
      '<label>E-mail<input name="email" type="email" autocomplete="email"></label>' +
      '<div class="mr-camisa"><span>Tamanho da camisa</span>' +
      ['P', 'M', 'G'].map(function (t) { return '<label class="mr-t"><input type="radio" name="camisa-' + i + '" value="' + t + '">' + t + '</label>'; }).join('') + '</div>';
    $('select[name=prova]', d).value = i === 0 ? provaInicial : (i === 1 ? provaInicial : '21k');
    return d;
  }

  function pessoas() {
    var n = +selP.value;
    while (lista.children.length < n) lista.appendChild(bloco(lista.children.length));
    while (lista.children.length > n) lista.removeChild(lista.lastChild);
    ajustar();
  }

  function ajustar() {
    [].forEach.call(lista.children, function (d, i) {
      var corre = $('select[name=prova]', d).value !== 'acompanhante';
      $('.mr-camisa', d).style.display = corre ? '' : 'none';
      var obriga = i === 0 || corre;
      $('input[name=telefone]', d).required = obriga;
      $('input[name=email]', d).required = obriga;
    });
    calcular();
  }

  function calcular() {
    var a = +selA.value, cont = {}, total = a * APTO;
    [].forEach.call(lista.children, function (d) { var k = $('select[name=prova]', d).value; cont[k] = (cont[k] || 0) + 1; total += PROVAS[k].valor; });
    var linhas = ['<tr><td>Petit Rio Hotel, ' + a + ' apto' + (a > 1 ? 's' : '') + ' duplo' + (a > 1 ? 's' : '') + ', 3 noites</td><td>' + a + ' × ' + brl(APTO) + '</td><td>' + brl(a * APTO) + '</td></tr>'];
    ['21k', '42k', 'desafio'].forEach(function (k) { if (cont[k]) linhas.push('<tr><td>Inscrição ' + PROVAS[k].nome + '</td><td>' + cont[k] + ' × ' + brl(PROVAS[k].valor) + '</td><td>' + brl(cont[k] * PROVAS[k].valor) + '</td></tr>'); });
    if (cont.acompanhante) linhas.push('<tr><td>Acompanhante' + (cont.acompanhante > 1 ? 's' : '') + ' sem prova</td><td>' + cont.acompanhante + '</td><td>incluído no apto</td></tr>');
    resumo.innerHTML = '<table>' + linhas.join('') + '<tr class="mr-total"><td colspan="2">Total</td><td>' + brl(total) + '</td></tr></table>' +
      '<p class="nota">Em até 12x no cartão pelo Mercado Pago. Passagem aérea cotada à parte, de acordo com a sua cidade de saída.</p>';
    form.dataset.total = total;
    return total;
  }

  function erro(t) { msg.textContent = t; msg.className = 'mr-msg mr-erro'; msg.scrollIntoView({ block: 'center', behavior: 'smooth' }); }

  selP.addEventListener('change', function () { aptos(); pessoas(); });
  selA.addEventListener('change', calcular);
  lista.addEventListener('change', function (e) { if (e.target.name === 'prova') ajustar(); });
  lista.addEventListener('input', function (e) {
    if (e.target.name === 'cpf') {
      var v = e.target.value.replace(/\D/g, '').slice(0, 11);
      e.target.value = v.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    msg.textContent = '';
    var dados = [].map.call(lista.children, function (d, i) {
      var c = $('input[name="camisa-' + i + '"]:checked', d);
      return {
        prova: $('select[name=prova]', d).value, nome: $('input[name=nome]', d).value, nascimento: $('input[name=nascimento]', d).value,
        cpf: $('input[name=cpf]', d).value, telefone: $('input[name=telefone]', d).value, email: $('input[name=email]', d).value, camisa: c ? c.value : ''
      };
    });
    for (var i = 0; i < dados.length; i++) if (dados[i].prova !== 'acompanhante' && !dados[i].camisa) return erro('Pessoa ' + (i + 1) + ': escolha o tamanho da camisa.');
    if (!dados.some(function (p) { return p.prova !== 'acompanhante'; })) return erro('Escolha a prova de pelo menos 1 pessoa.');
    if (!$('#mr-aceite').checked) return erro('Marque que concorda com o uso dos dados para a reserva e a inscrição.');
    if (window.MR_DEMO) return demo(dados);
    bt.disabled = true; bt.textContent = 'Gerando o pagamento...';
    fetch('/api/maratona', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ aptos: +selA.value, pessoas: dados, total: +form.dataset.total, pagina: location.pathname }) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (x) {
        if (x.ok && x.j.initPoint) { location.href = x.j.initPoint; return; }
        bt.disabled = false; bt.textContent = 'Ir para o pagamento';
        if (x.j.restam != null) { RESTAM = x.j.restam; aptos(); calcular(); }
        erro(x.j.error || 'Não deu certo. Tente de novo ou chame no WhatsApp.');
      })
      .catch(function () { bt.disabled = false; bt.textContent = 'Ir para o pagamento'; erro('Sem conexão. Tente de novo ou chame no WhatsApp.'); });
  });

  // DEMONSTRAÇÃO (página /demo-maratona-rio/): sem servidor e sem cobrança; mostra o que iria
  // para o Mercado Pago e os dados que ficariam no pedido.
  function cpfOk(c) {
    c = String(c).replace(/\D/g, '');
    if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false;
    for (var t = 9; t <= 10; t++) { var s = 0; for (var i = 0; i < t; i++) s += +c[i] * (t + 1 - i); if (((s * 10) % 11) % 10 !== +c[t]) return false; }
    return true;
  }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function demo(dados) {
    for (var i = 0; i < dados.length; i++) {
      var p = dados[i], q = 'Pessoa ' + (i + 1) + ': ';
      if (p.nome.trim().split(/\s+/).length < 2) return erro(q + 'escreva o nome completo.');
      if (!p.nascimento) return erro(q + 'informe a data de nascimento.');
      if (!cpfOk(p.cpf)) return erro(q + 'CPF inválido.');
      if ((i === 0 || p.prova !== 'acompanhante') && p.telefone.replace(/\D/g, '').length < 10) return erro(q + 'telefone com DDD.');
      if ((i === 0 || p.prova !== 'acompanhante') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email.trim())) return erro(q + 'e-mail inválido.');
    }
    var total = calcular(), a = +selA.value;
    var itens = [['Petit Rio Hotel, apto duplo, 3 noites (27 a 30/05/2027)', a, APTO]];
    ['21k', '42k', 'desafio'].forEach(function (k) { var n = dados.filter(function (p) { return p.prova === k; }).length; if (n) itens.push(['Inscrição ' + PROVAS[k].nome, n, PROVAS[k].valor]); });
    var ov = document.createElement('div');
    ov.className = 'mr-demo';
    ov.innerHTML = '<div class="mr-demo-caixa"><p class="mr-demo-aviso">DEMONSTRAÇÃO: no site de verdade, aqui abre o pagamento do Mercado Pago (até 12x no cartão). Nada foi cobrado nem gravado.</p>' +
      '<h3>Itens do pagamento</h3><table>' + itens.map(function (x) { return '<tr><td>' + x[0] + '</td><td>' + x[1] + ' × ' + brl(x[2]) + '</td><td>' + brl(x[1] * x[2]) + '</td></tr>'; }).join('') +
      '<tr class="mr-total"><td colspan="2">Total</td><td>' + brl(total) + '</td></tr></table>' +
      '<h3>Dados que ficam no pedido</h3><ol>' + dados.map(function (p) { return '<li><b>' + esc(p.nome) + '</b> · nasc. ' + esc(p.nascimento.split('-').reverse().join('/')) + ' · CPF ' + esc(p.cpf) + ' · ' + PROVAS[p.prova].nome + (p.camisa && p.prova !== 'acompanhante' ? ' · camisa ' + p.camisa : '') + (p.telefone ? ' · ' + esc(p.telefone) : '') + (p.email ? ' · ' + esc(p.email) : '') + '</li>'; }).join('') + '</ol>' +
      '<div class="mr-demo-bts"><a href="?status=approved#comprar">Simular pagamento aprovado</a><a href="?status=failure#comprar" class="mr-demo-sec">Simular pagamento recusado</a><button type="button" class="mr-demo-sec">Voltar e editar</button></div></div>';
    $('button', ov).onclick = function () { ov.remove(); };
    document.body.appendChild(ov);
  }

  // volta do Mercado Pago
  var st = new URLSearchParams(location.search).get('status');
  if (st) {
    var aviso = $('#mr-retorno');
    var txt = { approved: 'Pagamento aprovado! Vamos chamar você no WhatsApp, enviar o voucher do Petit Rio Hotel e fazer a inscrição na prova na Go Dream com os dados informados.', pending: 'Pagamento em análise. Assim que o Mercado Pago confirmar, a gente chama você no WhatsApp.', failure: 'O pagamento não foi concluído. Você pode tentar de novo abaixo ou chamar a gente no WhatsApp.' }[st];
    if (txt) { aviso.textContent = txt; aviso.className = 'mr-msg ' + (st === 'failure' ? 'mr-erro' : 'mr-ok'); aviso.hidden = false; setTimeout(function () { aviso.scrollIntoView({ block: 'center' }); }, 300); }
  }

  // botões "Quero este" dos cartões: já marcam a prova da pessoa 1
  [].forEach.call(document.querySelectorAll('a[data-prova]'), function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var s = $('#mr-lista select[name=prova]');
      if (s) { s.value = a.dataset.prova; ajustar(); }
      $('#comprar').scrollIntoView({ behavior: 'smooth' });
    });
  });

  for (var p = 1; p <= MAX; p++) selP.options[p - 1].disabled = false;
  aptos(); pessoas();
  if (!window.MR_DEMO) {
    fetch('/api/maratona', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      if (typeof j.restam !== 'number') return;
      RESTAM = j.restam;
      for (var p = 1; p <= MAX; p++) selP.options[p - 1].disabled = Math.ceil(p / 2) > RESTAM;
      if (Math.ceil(+selP.value / 2) > RESTAM && RESTAM > 0) { selP.value = Math.min(+selP.value, RESTAM * 2); pessoas(); }
      aptos(); calcular();
    }).catch(function () {});
  }
})();
