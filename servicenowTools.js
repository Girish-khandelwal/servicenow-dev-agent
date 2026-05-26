import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const instance =
  process.env.SN_INSTANCE;

// ======================================
// GET AUTH BASED ON AGENT
// ======================================

function getAuth(agent) {

  if (agent === "testing") {

    return {
      username:
        process.env.TEST_USERNAME,

      password:
        process.env.TEST_PASSWORD
    };
  }

  return {
    username:
      process.env.DEV_USERNAME,

    password:
      process.env.DEV_PASSWORD
  };
}

// ======================================
// CREATE RECORD
// ======================================

export async function createRecord(
  agent,
  table,
  fields
) {

  try {

    const auth =
      getAuth(agent);

    console.log(
      "Using Auth:",
      auth
    );

    const response =
      await axios.post(

        `${instance}/api/now/table/${table}`,

        fields,

        {
          auth: {
            username:
              auth.username,

            password:
              auth.password
          },

          headers: {
            "Content-Type":
              "application/json",

            "Accept":
              "application/json"
          }
        }
      );

    return response.data;

  } catch (error) {

    console.log(
      "CREATE RECORD ERROR:"
    );

    console.log(
      error.response?.data ||
      error.message
    );

    throw error;
  }
}

// ======================================
// UPDATE RECORD
// ======================================

export async function updateRecord(
  agent,
  table,
  sysId,
  fields
) {

  try {

    const auth =
      getAuth(agent);

    console.log(
      "Using Auth:",
      auth
    );

    const response =
      await axios.patch(

        `${instance}/api/now/table/${table}/${sysId}`,

        fields,

        {
          auth: {
            username:
              auth.username,

            password:
              auth.password
          },

          headers: {
            "Content-Type":
              "application/json",

            "Accept":
              "application/json"
          }
        }
      );

    return response.data;

  } catch (error) {

    console.log(
      "UPDATE RECORD ERROR:"
    );

    console.log(
      error.response?.data ||
      error.message
    );

    throw error;
  }
}