import React from "react";
import NotFoundEarthrise from "./NotFoundEarthrise.jsx";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
    this.setState({ errorInfo });
  }

  handleResetHome = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.hash = "";
    if (this.props.onReset) {
      this.props.onReset();
    } else {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <NotFoundEarthrise
          onHome={this.handleResetHome}
          homeHref={this.props.homeHref || "/"}
          showHome={this.props.showHome ?? !this.props.isPublicView}
        />
      );
    }

    return this.props.children;
  }
}
