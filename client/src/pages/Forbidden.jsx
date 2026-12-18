
import { Link } from "react-router-dom";
import { getSavedLanguage, getTranslations } from "../utils/language";

const Forbidden = () => {
    const t = getTranslations(getSavedLanguage());
    const errorText = t.errorPages;

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 dark:bg-slate-900">
            <div className="max-w-md w-full text-center">
                <h1 className="text-8xl font-bold text-red-600">
                    403
                </h1>

                <h2 className="mt-4 text-2xl font-semibold text-gray-800 dark:text-white">
                    {errorText.forbiddenTitle}
                </h2>

                <p className="mt-3 text-gray-500 dark:text-slate-400">
                    {errorText.forbiddenDescription}
                </p>

                <Link
                    to="/dashboard"
                    className="inline-block mt-6 px-6 py-3 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition"
                >
                    {errorText.backToDashboard}
                </Link>
            </div>
        </div>
    );
};

export default Forbidden;
