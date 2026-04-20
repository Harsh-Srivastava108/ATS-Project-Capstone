import "../styles/jobs.css";

const FilterChips = ({ selected, setSelected }) => {
  const filters = ["ALL", "FULL_TIME", "PART_TIME", "REMOTE", "INTERNSHIP"];

  return (
    <div className="filter-chips">
      {filters.map((type) => (
        <button
          key={type}
          className={`chip ${selected === type ? "chip-active" : ""}`}
          onClick={() => setSelected(type)}
        >
          {type.replace("_", " ")}
        </button>
      ))}
    </div>
  );
};

export default FilterChips;