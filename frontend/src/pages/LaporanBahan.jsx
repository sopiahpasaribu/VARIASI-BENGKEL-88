import { useStore } from "../store/useStore";
import { PackageSearch, ArrowUpRight, ArrowDownRight } from "lucide-react";
export default function LaporanBahan() {
  const materialLogs = useStore((state) => state.materialLogs) || [];
  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight uppercase">
            Keluar Masuk Barang
          </h1>
          <p className="text-slate-500 mt-1 text-sm font-medium">
            Pantau riwayat pergerakan stok barang bengkel secara detail.
          </p>
        </div>
      </div>
      <div className="rounded bg-white ring-1 ring-slate-200 shadow-sm overflow-hidden border-0">
        {" "}
        <div className="overflow-x-auto">
          {" "}
          <table className="w-full ">
            {" "}
            <thead className="bg-red-600 ">
              {" "}
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider text-left">
                  Tanggal
                </th>
                <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider text-left">
                  Nama Barang
                </th>
                <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider text-left">
                  Tipe
                </th>
                <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider text-right">
                  Qty
                </th>
                <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider text-left">
                  Keterangan
                </th>
              </tr>
            </thead>{" "}
            <tbody className="bg-white divide-y divide-slate-100">
              {" "}
              {materialLogs.length > 0 ? (
                materialLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-slate-50/80 transition-colors group"
                  >
                    {" "}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {" "}
                      <div className="text-sm font-bold text-slate-900">
                        {" "}
                        {new Date(log.tanggal).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                      </div>{" "}
                    </td>{" "}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {" "}
                      <div className="text-sm font-bold text-slate-900">
                        {log.nama}
                      </div>{" "}
                    </td>{" "}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {" "}
                      {log.type === "IN" ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-green-50 text-green-700">
                          {" "}
                          <ArrowDownRight className="w-3.5 h-3.5" /> Masuk{" "}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-red-50 text-red-700">
                          {" "}
                          <ArrowUpRight className="w-3.5 h-3.5" /> Keluar{" "}
                        </span>
                      )}{" "}
                    </td>{" "}
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-bold text-slate-900">
                      {" "}
                      {log.type === "IN" ? "+" : "-"}
                      {log.qty}{" "}
                    </td>{" "}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {" "}
                      <div
                        className="text-sm text-slate-600 font-medium truncate max-w-[200px]"
                        title={log.keterangan}
                      >
                        {" "}
                        {log.keterangan}{" "}
                      </div>{" "}
                    </td>{" "}
                  </tr>
                ))
              ) : (
                <tr>
                  {" "}
                  <td colSpan="5" className="px-6 py-16 text-center">
                    {" "}
                    <div className="w-16 h-16 bg-slate-50 flex items-center justify-center mx-auto mb-4">
                      {" "}
                      <PackageSearch className="w-8 h-8 text-slate-300" />{" "}
                    </div>{" "}
                    <p className="text-slate-500 font-medium text-sm">
                      Belum ada riwayat pergerakan barang.
                    </p>{" "}
                  </td>{" "}
                </tr>
              )}{" "}
            </tbody>{" "}
          </table>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
