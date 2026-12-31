import {requireAdminApiSession} from '@/lib/adminAuth';

export async function POST() {
  const {response} = await requireAdminApiSession();
  if (response) return response;
  return Response.json(
    {success: false, error: 'news_automation_disabled'},
    {status: 410, headers: {'Cache-Control': 'no-store'}}
  );
}
