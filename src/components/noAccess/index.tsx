import Link from "next/link";
import React from "react";
// import { Button, Row } from "react-bootstrap";
// import Layout from "../layout";
import Styles from "./styles.module.scss";

const NoAccess = (props: any) => {
  return (
    // <Layout noSidebar>
    <div className={Styles.no_access}>
      {/* <Row className={Styles.innerContainer}> */}
      <div className={Styles.logoContainer}>
        <img src="/img/bizup.png" style={{ width: "50px" }} alt="bizup logo" />
      </div>
      <p className={Styles.textInfo}>
        {props.customMessage || "You do not have access to this page."}
      </p>
      <div>
        <Link href="/">
          {/* <Button variant="outline-primary primaryButton">
              Go back home
            </Button> */}
        </Link>
      </div>
      {/* </Row> */}
    </div>
    // </Layout>
  );
};
export default NoAccess;
