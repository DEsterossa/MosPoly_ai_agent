import { Link } from "react-router-dom";
import { Icon } from "./ui";
import "./landing.css";

const steps = [
  {
    icon: "upload",
    title: "Загрузите договор",
    description: "Выберите тип договора и добавьте файл DOCX или PDF с текстовым слоем.",
  },
  {
    icon: "library",
    title: "Дождитесь проверки",
    description: "ViAgent разберёт документ на пункты и сверит условия с нормативной базой.",
  },
  {
    icon: "documents",
    title: "Изучите отчёт",
    description: "Откройте замечания, цитаты из договора и рекомендации по формулировкам.",
  },
] as const;

export function Landing() {
  return <>
    <section className="landing-hero">
      <div className="landing-intro">
        <h1>Проверьте договор перед подписанием</h1>
        <p>ViAgent сверяет условия с нормативной базой и показывает, какие пункты требуют внимания и почему.</p>
        <div className="landing-actions">
          <Link className="landing-primary" to="/check">Начать проверку <span aria-hidden="true">→</span></Link>
          <a className="landing-text-link" href="#how-it-works">Как проходит проверка</a>
        </div>
      </div>

      <div className="landing-report-backdrop">
        <figure className="landing-report">
          <figcaption className="landing-report-header">
            <span className="landing-icon"><Icon name="documents" size={21} /></span>
            <div>
              <span className="landing-report-label">Пример отчёта</span>
              <strong>Трудовой договор</strong>
            </div>
          </figcaption>
          <ul className="landing-findings" role="list">
            <li className="critical">
              <span className="landing-severity">Критическое</span>
              <strong>Сроки выплаты зарплаты</strong>
              <p>Уточните даты выплат в разделе об оплате труда.</p>
            </li>
            <li className="recommended">
              <span className="landing-severity">Рекомендация</span>
              <strong>Режим рабочего времени</strong>
              <p>Проверьте, как описаны рабочие часы и перерывы.</p>
            </li>
          </ul>
        </figure>
      </div>
    </section>

    <section className="landing-process" id="how-it-works" tabIndex={-1} aria-labelledby="process-heading">
      <h2 id="process-heading">Как проходит проверка</h2>
      <ol className="landing-steps" role="list">
        {steps.map(step => <li key={step.icon}>
          <span className="landing-icon"><Icon name={step.icon} size={20} /></span>
          <h3>{step.title}</h3>
          <p>{step.description}</p>
        </li>)}
      </ol>
    </section>
  </>;
}
