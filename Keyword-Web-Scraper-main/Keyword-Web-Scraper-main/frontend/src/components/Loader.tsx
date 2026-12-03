import "./Loader.css";

interface LoaderProps {
  text?: string;
}

function Loader({ text = "Loading..." }: LoaderProps) {
  return (
    <div className="spinner-container">
      <div className="spinner">
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
      </div>
      <p className="spinner-text">{text}</p>
    </div>
  );
}

export default Loader;
