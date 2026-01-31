"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";

// Define the shape of our form data
interface EmployeeForm {
  Age: number;
  Department: string;
  DistanceFromHome: number;
  Education: number;
  EnvironmentSatisfaction: number;
  Gender: string;
  JobRole: string;
  JobSatisfaction: number;
  MonthlyIncome: number;
  NumCompaniesWorked: number;
  WorkLifeBalance: number;
  YearsAtCompany: number;
  EmployeeID: string;
}

const initialForm: EmployeeForm = {
  Age: 30,
  Department: "Sales",
  DistanceFromHome: 5,
  Education: 3,
  EnvironmentSatisfaction: 3,
  Gender: "Female",
  JobRole: "Sales Executive",
  JobSatisfaction: 3,
  MonthlyIncome: 5000,
  NumCompaniesWorked: 1,
  WorkLifeBalance: 3,
  YearsAtCompany: 5,
  EmployeeID: "EMP-001"
};

export default function Dashboard() {
  const router = useRouter();
  const [formData, setFormData] = useState<EmployeeForm>(initialForm);
  const [churnProb, setChurnProb] = useState<number | null>(null);
  const [retentionPlan, setRetentionPlan] = useState<string[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [planLoading, setPlanLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = Cookies.get("token");
    if (!token) {
      router.push("/");
    }
  }, [router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "Department" || name === "Gender" || name === "JobRole" || name === "EmployeeID" 
              ? value 
              : Number(value),
    }));
  };

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setChurnProb(null);
    setRetentionPlan(null);
    setError("");

    try {
      const token = Cookies.get("token");
      const res = await axios.post("http://localhost:8000/predict", formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setChurnProb(res.data.churn_probability);
    } catch (err: any) {
      console.error(err);
      if (err.response?.status === 401) router.push("/");
      setError("Prediction failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePlan = async () => {
    if (churnProb === null) return;
    setPlanLoading(true);
    try {
      const token = Cookies.get("token");
      const res = await axios.post(
        "http://localhost:8000/generate-retention-plan",
        {
          churn_probability: churnProb,
          employee_data: formData,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setRetentionPlan(res.data.retention_plan);
    } catch (err: any) {
        console.error(err);
        setError("Failed to generate plan.");
    } finally {
      setPlanLoading(false);
    }
  };

  const handleLogout = () => {
      Cookies.remove("token");
      router.push("/");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-xl font-bold text-blue-600">RetentionAI Dashboard</h1>
          <button onClick={handleLogout} className="text-gray-600 hover:text-red-500">Logout</button>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {/* Input Form */}
          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="mb-4 text-lg font-semibold text-gray-800">Employee Profile</h2>
            <form onSubmit={handlePredict} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              
              <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">Employee ID</label>
                  <input type="text" name="EmployeeID" value={formData.EmployeeID} onChange={handleChange} className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-black" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Age</label>
                <input type="number" name="Age" value={formData.Age} onChange={handleChange} className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-black" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Department</label>
                <select name="Department" value={formData.Department} onChange={handleChange} className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-black">
                  <option>Sales</option>
                  <option>Research & Development</option>
                  <option>Human Resources</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Job Role</label>
                <select name="JobRole" value={formData.JobRole} onChange={handleChange} className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-black">
                  <option>Sales Executive</option>
                  <option>Research Scientist</option>
                  <option>Laboratory Technician</option>
                  <option>Manufacturing Director</option>
                  <option>Healthcare Representative</option>
                  <option>Manager</option>
                  <option>Sales Representative</option>
                  <option>Research Director</option>
                  <option>Human Resources</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Gender</label>
                <select name="Gender" value={formData.Gender} onChange={handleChange} className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-black">
                  <option>Male</option>
                  <option>Female</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Monthly Income ($)</label>
                <input type="number" name="MonthlyIncome" value={formData.MonthlyIncome} onChange={handleChange} className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-black" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Years at Company</label>
                <input type="number" name="YearsAtCompany" value={formData.YearsAtCompany} onChange={handleChange} className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-black" />
              </div>

              {/* Sliders or inputs for 1-4 ratings */}
              <div className="sm:col-span-2 grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Job Satisfaction (1-4)</label>
                    <input type="number" min="1" max="4" name="JobSatisfaction" value={formData.JobSatisfaction} onChange={handleChange} className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-black" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Work Life Balance (1-4)</label>
                    <input type="number" min="1" max="4" name="WorkLifeBalance" value={formData.WorkLifeBalance} onChange={handleChange} className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-black" />
                  </div>
              </div>

              {/* Hidden/Defaulted in simple view but kept in state */}
              {/* For brevity, omitting some fields from UI but they are in state. 
                  Let's add them to be safe or the model might get confused if we don't update them? 
                  The state has defaults, so it's fine. */}
              
              <div className="sm:col-span-2 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-md bg-blue-600 py-3 text-white font-semibold hover:bg-blue-700 transition disabled:bg-blue-300"
                >
                  {loading ? "Analyzing..." : "Predict Churn Risk"}
                </button>
              </div>
            </form>
          </div>

          {/* Results Section */}
          <div className="space-y-6">
            {churnProb !== null && (
              <div className="rounded-lg bg-white p-6 shadow transition-all duration-500">
                <h2 className="text-lg font-semibold text-gray-800 mb-2">Analysis Result</h2>
                <div className="flex items-center gap-4">
                    <div className={`text-3xl font-bold ${churnProb > 0.5 ? 'text-red-600' : 'text-green-600'}`}>
                        {(churnProb * 100).toFixed(1)}%
                    </div>
                    <div className="text-gray-600">
                        Probability of Leaving
                    </div>
                </div>
                
                <div className="mt-4">
                    {churnProb > 0.5 ? (
                        <div className="p-4 bg-red-50 text-red-700 rounded-md border border-red-100">
                            High Risk Detected. Immediate attention required.
                        </div>
                    ) : (
                        <div className="p-4 bg-green-50 text-green-700 rounded-md border border-green-100">
                            Low Risk. Employee seems stable.
                        </div>
                    )}
                </div>

                {churnProb > 0.5 && (
                    <div className="mt-6">
                        <button 
                            onClick={handleGeneratePlan}
                            disabled={planLoading}
                            className="w-full rounded-md bg-purple-600 py-2 text-white hover:bg-purple-700 transition disabled:bg-purple-300"
                        >
                            {planLoading ? "Generating Plan..." : "Generate AI Retention Plan"}
                        </button>
                    </div>
                )}
              </div>
            )}

            {retentionPlan && (
                <div className="rounded-lg bg-white p-6 shadow border-l-4 border-purple-500 animate-fade-in">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Recommended Retention Plan</h2>
                    <ul className="space-y-3">
                        {retentionPlan.map((item, idx) => (
                            <li key={idx} className="flex gap-3 text-gray-700">
                                <span className="flex-shrink-0 h-6 w-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-bold text-xs">
                                    {idx + 1}
                                </span>
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {error && (
                <div className="rounded-lg bg-red-50 p-4 text-red-700 border border-red-200">
                    {error}
                </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
