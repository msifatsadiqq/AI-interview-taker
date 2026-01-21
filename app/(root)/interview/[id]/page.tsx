import { getCurrentUser } from "@/lib/actions/auth.action";
import { getInterviewById } from "@/lib/actions/general.action";
import { redirect } from "next/navigation";
import InterviewWithProctoring from "@/components/InterviewWithProctoring";

interface PageProps {
  params: Promise<{ id: string }>;
}

const page = async ({ params }: PageProps) => {
  const { id } = await params;
  const user = await getCurrentUser();
  
  // If no user (not authenticated), this is likely an old candidate link
  // Redirect them to sign in or show error
  if (!user) {
    redirect("/sign-in");
  }
  
  const interview = await getInterviewById(id);

  if (!interview) redirect("/");
  
  // Use stored coverImage or fallback (server-side only, prevents hydration mismatch)
  const coverImage = interview.coverImage || "/covers/amazon.png";
  
  return (
    <InterviewWithProctoring
      interviewId={id}
      userName={user.name}
      userId={user.id}
      questions={interview.questions}
      coverImage={coverImage}
      role={interview.role}
      type={interview.type}
      techStack={interview.techstack}
      candidateEmail={user.email}
    />
  );
};

export default page;
