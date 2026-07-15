export default function ConfirmDeleteModal({
    open,
    count,
    title = "Delete Candidates",
    loading = false,
    onCancel,
    onConfirm,
}) {
    if (!open) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">

            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

                <div className="flex items-center gap-3">

                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-2xl">
                        🗑️
                    </div>

                    <div>

                        <h2 className="text-xl font-bold text-slate-800">
                            Delete Candidates
                        </h2>

                        <p className="text-sm text-slate-500">
                            This action cannot be undone.
                        </p>

                    </div>

                </div>

                <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4">

                    <p className="text-slate-700">

                        You are about to permanently delete

                        <span className="font-bold text-red-600">
                            {" "}
                            {count} candidate{count > 1 ? "s" : ""}
                        </span>

                        .

                    </p>

                </div>

                <div className="mt-8 flex justify-end gap-3">

                    <button
                        onClick={onCancel}
                        disabled={loading}
                        className="rounded-xl border border-slate-300 px-5 py-2 font-medium hover:bg-slate-100"
                    >
                        Cancel
                    </button>

                    <button
                        onClick={onConfirm}
                        disabled={loading}
                        className="rounded-xl bg-red-600 px-5 py-2 font-medium text-white hover:bg-red-700"
                    >
                        {loading
                            ? "Deleting..."
                            : "Delete"}
                    </button>

                </div>

            </div>

        </div>
    );
}