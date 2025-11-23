import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { UserContext } from "@/state";
import Link from "next/link";
import { foLogin, login } from "@/services/auth";
import { Eye, EyeOff } from "lucide-react";


const AuthLoginPage = () => {
  // Get context with proper type checking
  const userContext = UserContext();
  const router = useRouter();
  const [loading, setLoading] = useState<boolean>(false);
  const [phone, setPhone] = useState<string>("+91");
  const [otp, setOtp] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);

  const verifyUser = async () => {
    // Set loading state at the beginning
    setLoading(true);

    try {
      // Check if API URL is configured
      if (!process.env.NEXT_PUBLIC_BIZUP_API_URL) {
        console.error("API URL not configured");
        alert("API configuration error. Please contact support.");
        setLoading(false);
        return;
      }

      // First authenticate with the FO login
      const res = await foLogin(phone, otp);
      console.log("FO Login success:", res);

      if (!res || !res.user) {
        throw new Error("Invalid response from authentication service");
      }

      // Then get the user details using standard login
      try {
        const result = await login(phone, otp);
        console.log("User login success:", result);

        const userEmail: any = await (
          await fetch(`/api/auth/login?phone=${phone}`, {
            method: "GET",
          })
        ).json();
        if (!userEmail || !userEmail.email) {
          throw new Error("Invalid response from user service");
        }

        console.log("User email:", userEmail);
        // Dispatch the user state
        const state = res.user;
        state.email = userEmail?.email;
        delete state.password;

        // Check if userDispatch exists before calling it
        if (
          userContext.userDispatch &&
          typeof userContext.userDispatch === "function"
        ) {
          userContext.userDispatch(state, result);
          console.log("User state dispatched successfully");
        } else {
          console.error("userDispatch is not available in the context");
          // Store manually if the function is not available
          localStorage.setItem("bizupUserInfo", JSON.stringify(state));
          localStorage.setItem("bizupAPIUserInfo", JSON.stringify(result));
          // Force a state update to trigger the redirect useEffect
          window.location.href = "/crm/dailytasks";
        }

        // Router redirect will happen via useEffect
      } catch (loginErr) {
        console.error("User login error:", loginErr);
        alert(
          "Login successful but there was an error getting your user details."
        );
      }
    } catch (error: any) {
      console.error("Authentication error:", error);
      alert(
        error.message ||
          "Login failed. Please check your credentials and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log("Current user state:", userContext.userState);
    if (typeof userContext.userState === "object" && userContext.userState) {
      router.push("/");
    }
  }, [userContext.userState, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-background to-secondary p-4 sm:p-6">
      {/* Loading overlay */}
      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="h-16 w-16 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
        </div>
      )}

      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-card shadow-xl">
        <div className="p-8">
          {/* Logo */}
          <div className="mb-6 flex justify-center">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <span className="text-xl font-bold text-primary">B</span>
              </div>
              <span className="text-xl font-bold">Bizup</span>
            </Link>
          </div>

          {/* Heading */}
          <div className="mb-8 text-center">
            <h1 className="mb-2 text-2xl font-bold">Welcome to Bizup! 👋</h1>
            <p className="text-sm text-muted-foreground">
              Please sign in to your account
            </p>
          </div>

          {/* Form */}
          <form className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="phone" className="block text-sm font-medium">
                Phone Number
              </label>
              <div className="relative">
                <input
                  type="tel"
                  id="phone"
                  placeholder="Enter your mobile number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\s/g, ""))}
                  className="w-full rounded-md border border-input bg-background px-4 py-2 text-sm outline-none ring-offset-background transition-colors focus:border-primary focus:ring-2 focus:ring-ring focus:ring-offset-2"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-sm font-medium">
                  Password
                </label>
                <Link href="#" className="text-xs text-primary hover:underline">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password-field"
                  placeholder="Enter your password"
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-4 py-2 text-sm pr-10 outline-none ring-offset-background transition-colors focus:border-primary focus:ring-2 focus:ring-ring focus:ring-offset-2"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={verifyUser}
              className="flex w-full items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            >
              Sign In
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AuthLoginPage;
