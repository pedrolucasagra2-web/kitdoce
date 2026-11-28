const form = document.querySelector('#calculadora');
const price = document.querySelector('#preco');
const unit = document.querySelector('#unitario');
const error = document.querySelector('#erro');
const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const fields = ['custo', 'rendimento', 'margem', 'taxa', 'fixa', 'pedido'];

function readNumber(value) {
  const input = value.trim().replace(/\s+/g, '');
  if (/^\d+(?:[,.]\d+)?$/.test(input)) return Number(input.replace(',', '.'));
  if (/^\d{1,3}(?:\.\d{3})+,\d+$/.test(input)) return Number(input.replaceAll('.', '').replace(',', '.'));
  return NaN;
}

function calculate() {
  const inputs = Object.fromEntries(fields.map(name => [name, form.elements[name]]));
  const values = Object.fromEntries(fields.map(name => [name, readNumber(inputs[name].value)]));
  const { custo, rendimento, margem, taxa, fixa, pedido } = values;
  const invalid = fields.filter(name => !Number.isFinite(values[name]));
  if (!(custo > 0)) invalid.push('custo');
  if (!(rendimento >= 1 && Number.isSafeInteger(rendimento))) invalid.push('rendimento');
  if (!(pedido >= 1 && Number.isSafeInteger(pedido))) invalid.push('pedido');
  if (!(margem < 100) || !(taxa < 100) || margem + taxa >= 100) invalid.push('margem', 'taxa');
  fields.forEach(name => inputs[name].setAttribute('aria-invalid', String(invalid.includes(name))));
  const costPerUnit = custo / rendimento;
  const suggested = (costPerUnit + fixa / pedido) / (1 - (margem + taxa) / 100);
  const valid = invalid.length === 0 && Number.isFinite(suggested);
  unit.value = Number.isFinite(costPerUnit) && custo > 0 && rendimento >= 1 && Number.isSafeInteger(rendimento) ? money.format(costPerUnit) : '—';
  price.value = valid ? money.format(Math.ceil(Number((suggested * 100).toPrecision(15))) / 100) : '—';
  error.textContent = margem + taxa >= 100 ? 'A soma da margem e da taxa deve ficar abaixo de 100%.' : 'Confira os valores. O custo deve ser positivo e as quantidades devem ser inteiras.';
  error.hidden = valid;
}

form.addEventListener('submit', event => event.preventDefault());
form.addEventListener('input', calculate);
calculate();
