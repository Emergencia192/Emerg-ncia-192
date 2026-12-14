'use strict';
const $ = id => document.getElementById(id);
const cfg = window.SAMU_CONFIG || {};
const number = String(cfg.telefoneAlternativo || '').trim();
if (/^\+55\d{10,11}$/.test(number) && String(cfg.regiao || '').trim()) {
  $('alternate').disabled = !cfg.validado;
  $('alternate-text').textContent = cfg.regiao + ' • ' + number;
  $('alternate').addEventListener('click', () => { if(cfg.validado && navigator.onLine) location.href = 'tel:' + number; });
}
let message = '';
$('locate').addEventListener('click', () => {
  $('result').hidden = false; $('details').hidden = true; message = '';
  $('status').textContent = 'Obtendo posição… Não espere pelo GPS para ligar 192.';
  if (!window.isSecureContext || !navigator.geolocation) { $('status').textContent = 'GPS indisponível. Abra pelo endereço HTTPS ou informe o endereço à central.'; return; }
  $('locate').disabled = true;
  navigator.geolocation.getCurrentPosition(p => {
    $('locate').disabled = false;
    const lat = p.coords.latitude.toFixed(6), lon = p.coords.longitude.toFixed(6);
    const accuracy = Math.round(p.coords.accuracy);
    const stamp = new Date(p.timestamp).toLocaleString('pt-BR');
    const url = 'https://www.google.com/maps?q=' + lat + ',' + lon;
    $('status').textContent = 'Localização obtida neste dispositivo.';
    $('coords').textContent = 'Latitude: ' + lat + ' | Longitude: ' + lon;
    $('accuracy').textContent = 'Precisão estimada: ' + accuracy + ' m.' + (accuracy > 100 ? ' Precisão baixa: confirme o endereço.' : '');
    $('stamp').textContent = 'Horário da posição: ' + stamp;
    $('map').href = url;
    message = 'Localização do celular (confirme o local da ocorrência):\nLatitude: ' + lat + '\nLongitude: ' + lon + '\nPrecisão estimada: ' + accuracy + ' m\nHorário: ' + stamp + '\n' + url;
    $('details').hidden = false;
  }, e => {
    $('locate').disabled = false;
    $('status').textContent = (e.code === 1 ? 'Permissão de localização negada.' : e.code === 3 ? 'Tempo de busca excedido.' : 'Não foi possível obter a posição.') + ' Informe o endereço e pontos de referência à central; não atrase a ligação.';
  }, {enableHighAccuracy:true, timeout:15000, maximumAge:0});
});
$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(message); $('status').textContent = 'Localização copiada; ainda não foi enviada.'; }
  catch { $('status').textContent = 'Não foi possível copiar automaticamente. Selecione as coordenadas na tela.'; }
});
$('share').addEventListener('click', async () => {
  if (!navigator.share) { $('status').textContent = 'Compartilhamento indisponível. Use Copiar localização.'; return; }
  try { await navigator.share({title:'Localização do celular',text:message}); $('status').textContent = 'Compartilhamento solicitado. Confirme a entrega com o destinatário; o SAMU não foi acionado pelo aplicativo.'; }
  catch(e) { if(e.name !== 'AbortError') $('status').textContent = 'Falha ao compartilhar. Tente copiar a localização.'; }
});
function network() { $('network').textContent = navigator.onLine ? '' : 'Sem conexão de dados. O telefone pode funcionar se houver serviço de voz. O GPS pode falhar; mapas e envio podem exigir internet. O contato alternativo pode estar desatualizado.'; $('alternate').disabled = !cfg.validado || !navigator.onLine; }
window.addEventListener('online', network); window.addEventListener('offline', network); network();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
