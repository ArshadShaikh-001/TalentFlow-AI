import { Link } from "react-router-dom";

export default function DashboardCard({
    title,
    value,
    subtitle,
    icon,
    color = "bg-sky-600",
    to = null,
}) {
    const card = (
        <div
            className={`rounded-2xl ${color} p-6 text-white shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-xl`}
        >
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm opacity-90">{title}</p>

                    <h2 className="mt-2 text-4xl font-bold">
                        {value}
                    </h2>

                    {subtitle && (
                        <p className="mt-3 text-sm opacity-90">
                            {subtitle}
                        </p>
                    )}
                </div>

                <div className="text-5xl opacity-90">
                    {icon}
                </div>
            </div>
        </div>
    );

    if (to) {
        return (
            <Link to={to}>
                {card}
            </Link>
        );
    }

    return card;
}