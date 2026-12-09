import { requireUuid, StoreError, storeIsAdmin, type StoreClient } from './storeHttp.ts';

const RECOVERY_PAGE = 'https://www.rogersfeitosa.com.br/loja/entrar?reset=1';
const normalized = (email: string | null | undefined) => email?.trim().toLowerCase();

export async function createPaidOrderRecovery(db: StoreClient, adminId: string, input: unknown) {
  if (!await storeIsAdmin(db, adminId)) throw new StoreError(403, 'Acesso restrito ao administrador.');
  const id = requireUuid(input);
  const { data: order, error } = await db.from('store_orders')
    .select('id,user_id,buyer_email,status,is_live').eq('id', id).maybeSingle();
  if (error) throw error;
  if (!order || order.status !== 'paid' || order.is_live !== true)
    throw new StoreError(404, 'Só pedidos pagos em produção permitem recuperar o acesso.');
  const { data, error: authError } = await db.auth.admin.getUserById(order.user_id);
  const account = data?.user;
  if (authError) throw authError;
  if (!account?.email || account.is_anonymous || !account.email_confirmed_at
      || account.id !== order.user_id || normalized(account.email) !== normalized(order.buyer_email)
      || await storeIsAdmin(db, account.id))
    throw new StoreError(409, 'O cadastro não confere com o pedido. Verifique o titular antes de continuar.');
  const { error: auditError } = await db.from('store_admin_recoveries').insert({
    admin_id: adminId, buyer_id: account.id, order_id: order.id,
  });
  if (auditError?.code === '23505') throw new StoreError(429, 'Já foi gerado um link recentemente. Aguarde alguns minutos.');
  if (auditError) throw auditError;
  const result = await db.auth.admin.generateLink({
    type: 'recovery', email: account.email, options: { redirectTo: RECOVERY_PAGE },
  });
  if (result.error) throw result.error;
  const hash = result.data?.properties?.hashed_token;
  if (result.data?.user?.id !== account.id || typeof hash !== 'string' || !/^[a-z0-9_-]{32,128}$/i.test(hash))
    throw new StoreError(503, 'Não foi possível gerar o link de recuperação.');
  // Fragmento: não vai para o servidor da página. Só o clique explícito consome o token.
  return { url: RECOVERY_PAGE + '#recuperar=' + encodeURIComponent(hash), buyer_email: account.email };
}
