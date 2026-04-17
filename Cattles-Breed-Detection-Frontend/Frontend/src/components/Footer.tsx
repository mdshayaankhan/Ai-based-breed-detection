const Footer = () => {
  return (
    <footer className="bg-background border-t border-border">
      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Cattle Breed AI</h3>
            <p className="mt-3 text-sm text-muted-foreground">
              A modern AI-powered system for livestock breed identification. Built with TensorFlow,
              Flask, and React.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-foreground">Resources</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                <a href="/" className="hover:text-foreground">
                  Home
                </a>
              </li>
              <li>
                <a href="/breeds" className="hover:text-foreground">
                  Breed Gallery
                </a>
              </li>
              <li>
                <a href="/history" className="hover:text-foreground">
                  Prediction History
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-foreground">Contact</h3>
            <p className="mt-3 text-sm text-muted-foreground">
              For contributions, improvements, or feature ideas, please refer to the project repository.
            </p>
            <p className="mt-3 text-sm text-muted-foreground">Built with ❤️ for smart livestock management.</p>
          </div>
        </div>

        <div className="mt-8 border-t border-border pt-6 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Cattle Breed Prediction. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
