import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts';
import { matchesSpecification, projectsFor } from '../utils/property';

export function PriceComparison({ city, homeType, projectsByCity }) {
  const showingAll = homeType === 'All properties';
  const chartData = projectsFor(city, projectsByCity)
    .filter(project => matchesSpecification(project, homeType))
    .map(project => ({
      project: project.name.replace('Casagrand ', ''),
      starting: project.price,
      selected: project.price + (homeType === 'Villas' || homeType === 'Villa' ? 28 : homeType === '3 BHK' ? 16 : showingAll ? 12 : 7)
    }));

  return (
    <div className="chart-card">
      <div className="chart-heading"><b>{showingAll ? 'Property' : homeType} prices in {city}</b><small>₹ lakh · indicative</small></div>
      <ResponsiveContainer width="100%" height={190}>
        <BarChart data={chartData} margin={{ top: 8, right: 4, left: -22, bottom: 0 }}>
          <CartesianGrid stroke="#f0e9ea" vertical={false} />
          <XAxis dataKey="project" tick={{ fontSize: 9 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 9 }} axisLine={false} tickLine={false} />
          <Tooltip formatter={value => [`₹${value} L`, '']} cursor={{ fill: '#f8f3f4' }} />
          <Legend wrapperStyle={{ fontSize: 9 }} />
          <Bar dataKey="starting" name="Starting price" fill="#651423" radius={[4, 4, 0, 0]} />
          <Bar dataKey="selected" name={showingAll ? 'Typical price' : `Typical ${homeType}`} fill="#d6a24a" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AvailabilityChart({ city, homeType, projectsByCity, options }) {
  const cityOffset = Math.max(0, Object.keys(projectsByCity).indexOf(city));
  const typeOffset = Math.max(0, [...options.homeTypes, ...options.propertyTypes].indexOf(homeType));
  const data = [
    { name: 'Available', value: 18 + cityOffset * 3 + typeOffset, color: '#651423' },
    { name: 'Reserved', value: 6 + typeOffset * 2, color: '#d6a24a' },
    { name: 'Sold', value: 9 + cityOffset * 2, color: '#ddd3d5' }
  ];
  const totalHomes = data.reduce((total, item) => total + item.value, 0);

  return (
    <div className="chart-card availability-chart">
      <div className="donut-wrap">
        <ResponsiveContainer width="100%" height={130}>
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={38} outerRadius={57} paddingAngle={2}>
              {data.map(item => <Cell key={item.name} fill={item.color} />)}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
        <span><b>{totalHomes}</b>homes</span>
      </div>
      <div className="availability-list">
        {data.map(item => <div key={item.name}><span><i style={{ background: item.color }} />{item.name}</span><b>{item.value}</b></div>)}
      </div>
      <p className="chart-help">{homeType === 'All properties' ? 'All property' : homeType} inventory in {city}</p>
    </div>
  );
}

export function PriceTrendChart({ city, propertyType, projectsByCity, priceTrend, expanded }) {
  const projects = projectsFor(city, projectsByCity);
  const series = projects.map(project => project.name.replace('Casagrand ', ''));
  const typeAdjustment = propertyType === 'Villas' ? 22 : propertyType === 'Plots' ? -12 : 0;
  const data = (expanded ? priceTrend : priceTrend.slice(0, 6)).map((month, monthIndex) => {
    const point = { month: month.month };
    projects.forEach((project, projectIndex) => {
      point[series[projectIndex]] = project.price + typeAdjustment + monthIndex * (projectIndex + 1);
    });
    return point;
  });
  const colors = ['#651423', '#d6a24a', '#8d6570'];

  return (
    <div className="chart-card trend-chart">
      <div className="chart-heading"><b>{propertyType} in {city}</b><small>₹ lakh · demo data</small></div>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data} margin={{ top: 12, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid stroke="#f0e9ea" strokeDasharray="4 4" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 9 }} axisLine={false} tickLine={false} />
          <YAxis domain={['dataMin - 5', 'dataMax + 5']} tick={{ fontSize: 9 }} axisLine={false} tickLine={false} />
          <Tooltip formatter={(value, name) => [`₹${value} L`, name]} labelFormatter={label => `${label} 2026`} cursor={{ stroke: '#b8aaad', strokeDasharray: '4 4' }} />
          <Legend wrapperStyle={{ fontSize: 9 }} />
          {series.map((name, index) => <Line key={name} type="monotone" dataKey={name} stroke={colors[index]} strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 6 }} />)}
        </LineChart>
      </ResponsiveContainer>
      <p className="chart-help">Move your cursor over a month to see exact prices.</p>
    </div>
  );
}
