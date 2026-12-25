import React from "react";
import SectionMainTitle from "./../../Components/Ui/SectionMainTitle";
import JobItem from "../../Components/Ui/JobItem";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { getUserApplications } from "../../util/Http";
import LoadingPlaceholders from "../../Components/Ui/LoadingPlaceholders";
import NoDataBox from "../../Components/Ui/NoDataBox";
import { Link } from "react-router-dom";

const Applications = () => {
  const token = useSelector((state) => state.userInfo.token);

  const { data, isFetching, isError } = useQuery({
    queryKey: ["userApplications", token],
    queryFn: () => getUserApplications(token),
    enabled: Boolean(token),
  });

  const applications = data?.data?.jobs || [];

  return (
    <Container className="my-5">
      <SectionMainTitle title="Manage Your Applications" />
      {isFetching ? (
        <LoadingPlaceholders />
      ) : isError ? (
        <NoDataBox text="Could not load your applications. Please try again." />
      ) : applications.length === 0 ? (
        <div className="text-center my-5">
          <p className="mini_word">
            You have not applied to any jobs yet.{" "}
            <Link className="special_main_color" to="/jobs">
              Explore jobs
            </Link>
          </p>
        </div>
      ) : (
        <Row className="mt-4">
          {applications.map((job) => (
            <JobItem
              key={job.Application?.id || job.id}
              id={job.Application?.id}
              jobId={job.id}
              name={job.Company?.name}
              jobTitle={job.title}
              desc={job.description}
              logo={job.Company?.CompanyProfile?.logo}
              time={job.Application?.createdAt || job.createdAt}
              grid={false}
              profile={false}
              country={job.country}
              city={job.city}
              workplace={job.workplace}
              type={job.type}
              formatType="applications"
            />
          ))}
        </Row>
      )}
    </Container>
  );
};

export default Applications;
