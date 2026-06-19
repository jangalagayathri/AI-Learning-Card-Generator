import React from "react";
import "./Component.css";
export class Component extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      topic: "",
      cards: [],
      mode: "success",

      loading: false,

      error: "",

      socket: null,
    };
  }
  componentDidMount() {
    const ws = new WebSocket("ws://localhost:5000");

    ws.onopen = () => {
      console.log("Connected to WebSocket");
    };

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);

      console.log(msg);

      if (msg.type === "card") {
        this.setState((prevState) => ({
          cards: [...prevState.cards, msg],
        }));
      } else if (msg.type === "error") {
        this.setState({
          error: msg.message,

          loading: false,
        });
      } else if (msg.type === "complete") {
        this.setState({
          loading: false,
        });

        alert("All cards generated!");
      }
    };

    ws.onclose = () => {
      console.log("Disconnected");
    };

    this.setState({
      socket: ws,
    });
  }

  componentWillUnmount() {
    if (this.state.socket) {
      this.state.socket.close();
    }
  }

  handleTopicChange = (e) => {
    this.setState({
      topic: e.target.value,
    });
  };

  handleModeChange = (e) => {
    this.setState({
      mode: e.target.value,
    });
  };

  handleGenerate = () => {
    const { topic, mode, socket } = this.state;

    if (!topic) {
      alert("Please enter a topic");

      return;
    }

    this.setState({
      cards: [],

      error: "",

      loading: true,
    });

    socket.send(
      JSON.stringify({
        topic,

        mode,

        retry: false,
      }),
    );
  };

  handleRetry = () => {
    const { topic, mode, socket } = this.state;

    this.setState({
      error: "",

      loading: true,
    });

    socket.send(
      JSON.stringify({
        topic,

        mode,

        retry: true,
      }),
    );
  };

  render() {
    return (
      <>
        <div className="container">
          <h1>AI Learning Card Generator</h1>
          <input
            type="text"
            placeholder="Enter Topic"
            value={this.state.topic}
            onChange={this.handleTopicChange}
          ></input>
          <select value={this.state.mode} onChange={this.handleModeChange}>
            <option value="success">Success Mode</option>
            <option value="failure">Failure Mode</option>
          </select>
          <button onClick={this.handleGenerate}>Generate</button>
          {this.state.loading && <p>Generating cards...</p>}
          {this.state.cards.map((card) => (
            <div className="card" key={card.cardNo}>
              <h2>{card.data.title}</h2>

              <p>{card.data.concept}</p>

              <h4>Fun Fact</h4>

              <p>{card.data.funFact}</p>
            </div>
          ))}

          {this.state.error && (
            <div className="error">
              <h3>Card 3 Failed</h3>

              <p>{this.state.error}</p>

              <button onClick={this.handleRetry}>Retry</button>
            </div>
          )}
        </div>
      </>
    );
  }
}
