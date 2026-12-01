"use client";
import { AccountHistory } from "@/features/account/workspace-views";
import Link from "@/components/shared/app-link";
import { useEffect, useState } from "react";
import { Clock3, Download, History, Plane, Search } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { Badge, EmptyState, PageHeading } from "@/components/ui/primitives";
import { downloadFile, formatDate } from "@/lib/utils";
import { seedRecords, simulations } from "@/mocks/data";

function DemoSessionHistory() {
  const { state, t, hydrated } = useApp();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(0);
  useEffect(() => {
    setPage(0);
  }, [query, status]);
  const records = [...state.records, ...seedRecords].filter(
    (record) =>
      (status === "all" || record.status === status) &&
      `${t(simulations.find((item) => item.id === record.mode)?.title ?? { pt: "Simulado", en: "Simulation" })} ${formatDate(record.date, state.locale)}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const pages = Math.max(1, Math.ceil(records.length / 5));
  const visible = records.slice(page * 5, page * 5 + 5);
  function exportHistory() {
    const rows = [
      ["session", "date", "mode", "minutes", "icao_demo", "status", "demonstration"],
      ...records.map((record) => [
        record.id,
        record.date,
        record.mode,
        String(record.duration),
        String(record.level),
        record.status,
        "true",
      ]),
    ];
    downloadFile(
      "aerospeak-demo-history.csv",
      "\uFEFF" +
        rows
          .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","))
          .join("\r\n"),
      "text/csv;charset=utf-8",
    );
  }
  return (
    <>
      <PageHeading
        eyebrow="FLIGHT LOG"
        title={t("Cada sessão, parte da sua história.", "Every session, part of your story.")}
        description={t(
          "Reveja os treinos demonstrativos e encontre seu próximo ponto de partida.",
          "Review demonstration sessions and find your next starting point.",
        )}
      >
        <Button variant="outline" onClick={exportHistory} disabled={!hydrated || !records.length}>
          <Download size={16} />
          {t("Exportar histórico", "Export history")}
        </Button>
      </PageHeading>
      <div className="history-toolbar">
        <div className="search-input-wrap">
          <Search size={18} />
          <input
            className="input"
            disabled={!hydrated}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("Buscar modalidade ou data…", "Search mode or date…")}
            aria-label={t("Buscar no histórico", "Search history")}
          />
        </div>
        <select
          className="select"
          disabled={!hydrated}
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          aria-label={t("Filtrar por status", "Filter by status")}
        >
          <option value="all">{t("Todas as sessões", "All sessions")}</option>
          <option value="completed">{t("Concluídas", "Completed")}</option>
          <option value="partial">{t("Parciais", "Partial")}</option>
        </select>
      </div>
      {records.length ? (
        <section className="panel table-panel">
          <div className="panel-heading">
            <div>
              <h2>{t("Seu diário de treinamento", "Your training log")}</h2>
              <p>
                {records.length} {t("sessões demonstrativas", "demonstration sessions")}
              </p>
            </div>
            <History size={19} className="text-blue" />
          </div>
          <div className="table-wrap history-desktop-table">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t("MODALIDADE", "MODE")}</th>
                  <th>{t("DATA", "DATE")}</th>
                  <th>{t("DURAÇÃO", "DURATION")}</th>
                  <th>{t("NÍVEL DEMO", "DEMO LEVEL")}</th>
                  <th>STATUS</th>
                  <th>{t("RELATÓRIO", "REPORT")}</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((record) => (
                  <tr key={record.id}>
                    <td>
                      <div className="history-mode">
                        <span className="icon-tile">
                          <Plane size={16} />
                        </span>
                        <div>
                          {t(
                            simulations.find((item) => item.id === record.mode)?.title ?? {
                              pt: "Simulado",
                              en: "Simulation",
                            },
                          )}
                          <small>{t("Dados ilustrativos", "Illustrative data")}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      {formatDate(record.date, state.locale, {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                      <small>
                        {formatDate(record.date, state.locale, {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </small>
                    </td>
                    <td>
                      <span className="flex items-center gap-1.5">
                        <Clock3 size={13} />
                        {record.duration} min
                      </span>
                    </td>
                    <td>
                      <b>ICAO {record.level}</b>
                    </td>
                    <td>
                      <Badge tone={record.status === "completed" ? "green" : "amber"}>
                        {record.status === "completed"
                          ? t("Concluída", "Completed")
                          : t("Parcial", "Partial")}
                      </Badge>
                    </td>
                    <td>
                      <Button asChild variant="outline" size="sm">
                        <Link
                          href={`/dashboard/performance?session=${encodeURIComponent(record.id)}`}
                        >
                          {t("Ver relatório", "View report")}
                        </Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="history-mobile-list">
            {visible.map((record) => (
              <article className="history-mobile-record" key={record.id}>
                <div className="history-mode">
                  <span className="icon-tile">
                    <Plane size={18} />
                  </span>
                  <div>
                    <h3>
                      {t(
                        simulations.find((item) => item.id === record.mode)?.title ?? {
                          pt: "Simulado",
                          en: "Simulation",
                        },
                      )}
                    </h3>
                    <p>
                      {formatDate(record.date, state.locale, {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}{" "}
                      {t("às", "at")}{" "}
                      {formatDate(record.date, state.locale, {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
                <div className="history-mobile-meta">
                  <span>
                    <Clock3 size={13} />
                    {record.duration} min
                  </span>
                  <b>
                    ICAO {record.level} <small>DEMO</small>
                  </b>
                  <Badge tone={record.status === "completed" ? "green" : "amber"}>
                    {record.status === "completed"
                      ? t("Concluída", "Completed")
                      : t("Parcial", "Partial")}
                  </Badge>
                </div>
                <Button asChild variant="outline" size="sm">
                  <Link href={`/dashboard/performance?session=${encodeURIComponent(record.id)}`}>
                    {t("Ver relatório", "View report")}
                  </Link>
                </Button>
              </article>
            ))}
          </div>
          <div className="table-pagination">
            <span>{t(`Página ${page + 1} de ${pages}`, `Page ${page + 1} of ${pages}`)}</span>
            <div>
              <Button
                variant="outline"
                size="sm"
                disabled={page === 0}
                onClick={() => setPage(page - 1)}
              >
                {t("Anterior", "Previous")}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page + 1 >= pages}
                onClick={() => setPage(page + 1)}
              >
                {t("Próxima", "Next")}
              </Button>
            </div>
          </div>
        </section>
      ) : (
        <section className="panel">
          <EmptyState
            icon={<Search size={25} />}
            title={t("Nenhuma sessão nesta busca.", "No sessions match this search.")}
            description={t(
              "Tente outra modalidade, data ou status.",
              "Try another mode, date or status.",
            )}
          >
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setStatus("all");
              }}
            >
              {t("Limpar filtros", "Clear filters")}
            </Button>
          </EmptyState>
        </section>
      )}
      <p className="assessment-notice">
        {t(
          "As sessões iniciais são fictícias. Sessões realizadas na demonstração são acrescentadas apenas ao histórico deste navegador.",
          "Initial sessions are fictional. Sessions completed in the demo are added only to this browser's history.",
        )}
      </p>
    </>
  );
}

export function SessionHistory() {
  const { mode } = useApp();
  return mode === "account" ? <AccountHistory /> : <DemoSessionHistory />;
}
