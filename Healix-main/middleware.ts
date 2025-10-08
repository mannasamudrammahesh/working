import { authMiddleware } from "@clerk/nextjs";

export default authMiddleware({
  publicRoutes: [
    "/", 
    "/Home", 
    "/Contact", 
    "/Chat",
    "/voice-demo",
    "/voice-test",
    "/api/uploadthing", 
    "/api/send", 
    "/api/chat",
    "/api/stt",
    "/api/tts",
    "/api/translate",
    "/api/emotion-detect",
    "/insights", 
    "/skin-analysis"
  ],
});
 
export const config = {
  matcher: ['/((?!.+\\.[\\w]+$|_next).*)', '/', '/(api|trpc)(.*)'],
};
 