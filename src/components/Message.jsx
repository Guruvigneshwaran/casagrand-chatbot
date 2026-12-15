import { EMPTY_OPTIONS } from '../constants';
import { customerFacingText } from '../utils/chat';
import { formatPrice, matchesSpecification, projectsFor } from '../utils/property';
import { AvailabilityChart, PriceComparison, PriceTrendChart } from './Charts';

function Projects({ city, specification, projectsByCity }) {
  const showingAll = specification === 'All properties';
  const projects = projectsFor(city, projectsByCity).filter(project => matchesSpecification(project, specification));
  return <>
    <p>{showingAll
      ? <>Here are all available <strong>apartments, flats and villas in {city}</strong>:</>
      : <>Here are homes matching your <strong>{specification} search in {city}</strong>:</>}
    </p>
    {projects.length
      ? <div className="project-grid">{projects.map(project => <div className="project-card" key={project.name}><div><b>{project.name}</b><small>{project.location}</small></div><span>{project.types.join(' & ')}</span><em>From {formatPrice(project.price)}</em></div>)}</div>
      : <p>No demo projects match that selection yet. Try another home type.</p>}
  </>;
}

function BotContent({ message, onChoice, demoData, expanded }) {
  const city = message.selections?.city || 'Chennai';
  const specification = message.selections?.specification || '3 BHK';
  const showingAll = specification === 'All properties';
  const resultLabel = showingAll ? `properties in ${city}` : `${specification} homes in ${city}`;
  const projectsByCity = demoData?.projectsByCity || {};
  const options = demoData?.options || EMPTY_OPTIONS;

  if (message.html) return <div dangerouslySetInnerHTML={{ __html: message.html }} />;
  if (message.kind === 'choice') return <><p>{message.question}</p><div className="message-choices">{message.options.map(option => <button type="button" key={option} disabled={Boolean(message.selected)} className={message.selected === option ? 'selected' : ''} onClick={() => onChoice(message, option)}>{option}</button>)}</div></>;
  if (message.kind === 'welcome') return <><p>Hi! I’m <strong>Casa</strong>, your home-finding assistant.</p><p>I can help you explore projects, compare prices and preview availability. What kind of home are you looking for?</p></>;
  if (message.kind === 'prices') return <><p>Here is the comparison you requested for <strong>{resultLabel}</strong>:</p><PriceComparison city={city} homeType={specification} projectsByCity={projectsByCity} /><p>These are demo values. Live prices may vary.</p></>;
  if (message.kind === 'availability') return <><p>Here is the availability for <strong>{resultLabel}</strong>:</p><AvailabilityChart city={city} homeType={specification} projectsByCity={projectsByCity} options={options} /><p>Inventory is indicative and may change.</p></>;
  if (message.kind === 'trends') return <><p>Here are the market trends for <strong>{showingAll ? `all properties in ${city}` : `${specification.toLowerCase()} in ${city}`}</strong>:</p><PriceTrendChart city={city} propertyType={showingAll ? 'All properties' : specification} projectsByCity={projectsByCity} priceTrend={demoData?.priceTrend || []} expanded={expanded} /><p>Move your cursor over any month to explore the prices.</p></>;
  if (message.kind === 'projects') return <Projects city={city} specification={specification} projectsByCity={projectsByCity} />;
  if (message.kind === 'input-error') return <><p><strong>I couldn’t understand that message.</strong></p><p>{message.error}</p><p>You can also use one of the options below.</p></>;
  if (message.kind === 'visit') return <><p>I can help prepare a site-visit request.</p><p>Which project and day work best for you?</p></>;
  if (message.kind === 'hello') return <p>Hello! Are you exploring Chennai, Bengaluru, Coimbatore or Hyderabad?</p>;
  return <><p><strong>I couldn’t match that request.</strong></p><p>Please check the spelling, or tell me your preferred <strong>city</strong>, <strong>budget</strong> and <strong>home type</strong>.</p><p>You can also use one of the options below.</p></>;
}

export default function Message({ message, onChoice, demoData, expanded }) {
  return (
    <div className={`message-row ${message.role}`}>
      {message.role === 'bot' && <div className="message-avatar">C</div>}
      <div className="message-bubble">
        {message.role === 'user' ? <p>{customerFacingText(message.text)}</p> : <BotContent message={message} onChoice={onChoice} demoData={demoData} expanded={expanded} />}
        <time>{message.time}</time>
      </div>
    </div>
  );
}
