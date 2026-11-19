import Image from "next/image";
export default function Footer() {
  return (
    <footer>
      {   <footer className="footer">
        <div className="footer-logo">
          <Image
          src="/images/logo.png"
          alt="شعار فندق غرناطة"
          width={50} height={50}
          className="logo-image"/>
          <div>
            <h3>فندق غرناطة</h3>
            <span>Granada HOTEL</span>
          </div>
        </div>

        <p>
          نسعد بخدمتكم ونتمنى لكم إقامة سعيدة.
        </p>

        <span className="copyright">
          © 2026 Granada HOTEL. ALL RIGHTS RESERVED.
        </span>
      </footer> }
    </footer>
  );
}