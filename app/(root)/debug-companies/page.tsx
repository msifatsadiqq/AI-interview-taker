import { auth } from "@/firebase/admin";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getUserCompanies } from "@/lib/actions/company.action";

async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("session")?.value;
    
    if (!sessionCookie) return null;
    
    const decodedClaims = await auth.verifySessionCookie(sessionCookie, true);
    return {
      id: decodedClaims.uid,
      email: decodedClaims.email || "",
      name: decodedClaims.name || "",
    };
  } catch (error) {
    return null;
  }
}

export default async function DebugPage() {
  const user = await getCurrentUser();
  
  // Require authentication
  if (!user) {
    redirect('/sign-in');
  }
  
  const userId = user.id;
  
  const companiesResult = await getUserCompanies(userId);
  const companies = companiesResult.success ? (companiesResult.companies || []) : [];

  return (
    <div className="min-h-screen p-8 bg-gray-900 text-white">
      <h1 className="text-3xl font-bold mb-6">Debug: Company Check</h1>
      
      <div className="space-y-4">
        <div className="bg-gray-800 p-4 rounded-lg">
          <h2 className="text-xl font-semibold mb-2">User Info</h2>
          <pre className="text-sm overflow-auto">
            {JSON.stringify({ user, userId }, null, 2)}
          </pre>
        </div>

        <div className="bg-gray-800 p-4 rounded-lg">
          <h2 className="text-xl font-semibold mb-2">Companies Result</h2>
          <pre className="text-sm overflow-auto">
            {JSON.stringify(companiesResult, null, 2)}
          </pre>
        </div>

        <div className="bg-gray-800 p-4 rounded-lg">
          <h2 className="text-xl font-semibold mb-2">Decision</h2>
          <p className="text-lg">
            Has Company: <span className="font-bold text-green-400">{companies.length > 0 ? 'YES' : 'NO'}</span>
          </p>
          <p className="text-lg">
            Companies Count: <span className="font-bold text-blue-400">{companies.length}</span>
          </p>
          <p className="text-sm text-gray-400 mt-2">
            {companies.length > 0 
              ? '✅ Would show campaigns page' 
              : '❌ Would show create company form'
            }
          </p>
        </div>

        <div className="bg-gray-800 p-4 rounded-lg">
          <h2 className="text-xl font-semibold mb-2">Companies List</h2>
          {companies.length === 0 ? (
            <p className="text-gray-400">No companies found</p>
          ) : (
            <ul className="space-y-2">
              {companies.map((company) => (
                <li key={company.id} className="bg-gray-700 p-2 rounded">
                  <div className="font-semibold">{company.name}</div>
                  <div className="text-sm text-gray-400">ID: {company.id}</div>
                  <div className="text-sm text-gray-400">Slug: {company.slug}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
