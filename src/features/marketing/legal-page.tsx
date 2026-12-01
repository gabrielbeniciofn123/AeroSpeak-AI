"use client";
import Link from "@/components/shared/app-link";
import { Logo } from "@/components/shared/logo";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { LanguageToggle } from "@/components/shared/preferences";

export function LegalPage({ type }: { type: "privacy" | "terms" }) {
  const { t } = useApp();
  return (
    <main className="legal-page" id="main-content">
      <div className="flex items-center justify-between">
        <Logo />
        <LanguageToggle />
      </div>
      <h1>
        {type === "privacy" ? t("Privacidade", "Privacy") : t("Termos de uso", "Terms of use")}
      </h1>
      <p>
        {t(
          "Versão de desenvolvimento · 1 de dezembro de 2026",
          "Development version · December 1, 2026",
        )}
      </p>
      <h2>{t("Sobre esta versão", "About this version")}</h2>
      <p>
        {t(
          "AeroSpeak AI oferece prática de inglês aeronáutico. A conta pessoal utiliza Supabase quando o serviço está configurado. Sem essa configuração, o cadastro e o login ficam indisponíveis. A área identificada como demonstração contém exemplos fictícios, separados da conta pessoal. IA, avatar ao vivo e cobrança ainda não estão ativos.",
          "AeroSpeak AI provides aviation English practice. Personal accounts use Supabase when the service is configured. Without configuration, registration and login are unavailable. The area labeled demonstration contains fictional examples, separate from personal accounts. AI, live avatars and billing are not active yet.",
        )}
      </p>
      {type === "privacy" ? (
        <>
          <h2>{t("Conta pessoal e armazenamento", "Personal account and storage")}</h2>
          <p>
            {t(
              "Na conta pessoal, perfil, preferências, respostas de prática, histórico e plano de estudos são persistidos no Supabase, com acesso restrito ao titular. A senha é tratada pelo Supabase Auth e não é salva nas tabelas da aplicação. Cookies HttpOnly mantêm a sessão. Somente idioma e tema são guardados no armazenamento local fora da demonstração. Você pode solicitar a exclusão da conta em Configurações; a operação depende da configuração administrativa do serviço.",
              "In personal accounts, profiles, preferences, practice responses, history and study plans are stored in Supabase with access restricted to their owner. Supabase Auth handles passwords; application tables do not store them. HttpOnly cookies maintain the session. Only language and theme are kept in local storage outside the demonstration. Account deletion is available in Settings and requires the service's administrative configuration.",
            )}
          </p>
          <h2>{t("Dados da demonstração", "Demonstration data")}</h2>
          <p>
            {t(
              "O perfil, favoritos, atividades e resultados fictícios da demonstração ficam apenas neste navegador. Use dados fictícios nessa área. Limpar o armazenamento local ou restaurar a demonstração remove esses exemplos, sem excluir uma conta pessoal.",
              "The demonstration's fictional profile, saved questions, activities and results stay in this browser. Use fictional information in that area. Clearing local storage or resetting the demonstration removes those examples without deleting a personal account.",
            )}
          </p>
          <h2>{t("Microfone e câmera", "Microphone and camera")}</h2>
          <p>
            {t(
              "Os controles de teste solicitam acesso ao microfone e à câmera somente após uma ação sua. Esses testes são locais e não gravam nem enviam mídia. O armazenamento de gravações está preparado para exigir consentimento explícito e acesso privado, mas a captura de gravações ainda não está ativa na interface. Listening usa a síntese de voz disponível no navegador ou sistema.",
              "Test controls request microphone and camera access only after your action. These local tests do not record or upload media. Recording storage is prepared to require explicit consent and private access, but recording capture is not active in the interface. Listening uses speech synthesis available in your browser or operating system.",
            )}
          </p>
          <h2>{t("Serviços e integrações", "Services and integrations")}</h2>
          <p>
            {t(
              "O Supabase fornece autenticação, banco e armazenamento quando configurado. Não há ferramentas de análise, cookies publicitários ou provedores pagos de IA conectados nesta versão. Imagens e fontes acompanham a aplicação. O provedor de hospedagem e o Supabase podem processar informações técnicas necessárias à operação, segundo suas próprias políticas.",
              "Supabase provides authentication, database and storage when configured. This version has no analytics tools, advertising cookies or paid AI providers connected. Images and fonts are served with the application. The hosting provider and Supabase may process technical information necessary for operation under their own policies.",
            )}
          </p>
        </>
      ) : (
        <>
          <h2>{t("Finalidade de treinamento", "Training purpose")}</h2>
          <p>
            {t(
              "A prática tem finalidade educacional e não constitui certificação oficial da ANAC ou ICAO. As notas na demonstração são fictícias. A conta pessoal não recebe avaliação automática nesta fase. Os exemplos de comunicação não substituem manuais, instrução, regulamentação ou procedimentos operacionais aplicáveis.",
              "Practice is educational and does not constitute official ANAC or ICAO certification. Demonstration grades are fictional. Personal accounts do not receive automatic assessments in this phase. Communication examples do not replace applicable manuals, instruction, regulations or operating procedures.",
            )}
          </p>
          <h2>{t("Planos e acesso", "Plans and access")}</h2>
          <p>
            {t(
              "Os preços apresentados são ilustrativos e o checkout está desativado. A seleção de plano na demonstração altera somente os exemplos locais. A conta pessoal utiliza e-mail confirmado e senha própria; mantenha suas credenciais em sigilo e utilize apenas dados e conteúdos que tenha autorização para fornecer.",
              "Displayed prices are illustrative and checkout is disabled. Selecting a demonstration plan changes only local examples. Personal accounts use confirmed email and an individual password; keep credentials private and provide only data and content you are authorized to share.",
            )}
          </p>
          <h2>{t("Limitações", "Limitations")}</h2>
          <p>
            {t(
              "A aplicação está em desenvolvimento. A disponibilidade da conta depende do servidor e da configuração do Supabase. A personagem Sarah Mitchell é fictícia; a fotografia é ilustrativa e não representa uma examinadora real associada à plataforma. Questões de prática são autorais; não envie provas confidenciais ou materiais sem autorização.",
              "The application is in development. Account availability depends on the server and Supabase configuration. Sarah Mitchell is a fictional character; the photo is illustrative and does not represent a real examiner associated with the platform. Practice questions are original; do not submit confidential exams or unauthorized materials.",
            )}
          </p>
        </>
      )}
      <Button asChild className="mt-6">
        <Link href="/">{t("Voltar ao início", "Back to home")}</Link>
      </Button>
    </main>
  );
}
