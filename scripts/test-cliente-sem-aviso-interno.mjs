import assert from 'node:assert/strict';

assert.equal(process.env.NODE_ENV, 'test');
assert.equal(process.env.ZAPFLOW_TEST_MEMORY, '1');

const { db, getSetting, setSetting } = await import('../server/db.mjs');
const { handleInboundMessage } = await import('../server/inbound.mjs');
setSetting('ai_config', { ...getSetting('ai_config', {}), autoReply: true, apiKey: '' });
setSetting('auto_reply_rules', { aiDebounceSec: 0 });

const sent = [];
await handleInboundMessage({ phone: '5500000000090', name: 'Cliente', text: 'bom dia', send: async (t) => sent.push(t) });
assert.ok(sent.length > 0);
assert.ok(sent.every((t) => !/BYOK|Conexões/.test(t)), sent.join(' | '));
assert.equal(db.prepare("SELECT COUNT(*) c FROM messages WHERE body LIKE '%BYOK%' AND contact_id IN (SELECT id FROM contacts WHERE phone = '5500000000090')").get().c, 0);
console.log('ok sem chave de IA o cliente não recebe aviso interno');
process.exit(0);
