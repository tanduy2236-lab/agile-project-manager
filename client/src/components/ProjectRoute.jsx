import { useEffect, useState } from "react";
import { Navigate, Outlet, useParams } from "react-router-dom";

import { getProjectById } from "../api/project.api";

const ProjectRoute = () => {
    const { id } = useParams();
    const [status, setStatus] = useState("loading");

    useEffect(() => {
        let cancelled = false;

        const verifyMembership = async () => {
            try {
                await getProjectById(id);
                if (!cancelled) setStatus("allowed");
            } catch (error) {
                if (cancelled) return;

                if (error.response?.status === 403) {
                    setStatus("forbidden");
                } else {
                    setStatus("allowed");
                }
            }
        };

        verifyMembership();

        return () => {
            cancelled = true;
        };
    }, [id]);

    if (status === "loading") return null;
    if (status === "forbidden") return <Navigate to="/403" replace />;

    return <Outlet />;
};

export default ProjectRoute;
