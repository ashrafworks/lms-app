import express from "express";
import Session from "../models/Session.js";
import Course from "../models/Course.js";

const router = express.Router();

// GET cart
router.get("/", async (req, res) => {
  const sessionId = req.signedCookies.sid;

  const sessionData = await Session.findById(sessionId);

  if (!sessionData) {
    return res.status(200).json([]);
  }

  const courseIds = sessionData.data.cart.map(({ courseId }) => courseId);

  const cartCourses = await Course.find({ _id: { $in: courseIds } })
    .select("name price image")
    .lean();

  const data = sessionData.data.cart.map(({ quantity }, i) => {
    const { _id: id, ...course } = cartCourses[i];
    console.log(id);
    return { ...course, id, quantity };
  });

  return res.json(data);
});

// Add to cart
router.post("/", async (req, res) => {
  try {
    const courseId = req.body.courseId;
    const sessionId = req.signedCookies.sid;
    const result = await Session.updateOne(
      {
        _id: sessionId,
        "data.cart.courseId": courseId,
      },
      {
        $inc: {
          "data.cart.$.quantity": 1,
        },
      }
    );

    if (result.matchedCount === 0) {
      await Session.updateOne(
        { _id: sessionId },
        {
          $push: {
            "data.cart": {
              courseId,
              quantity: 1,
            },
          },
        }
      );
    }

    return res.status(201).json({ message: "Course cart added successfully" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "something went wrong" });
  }
});

// Remove course from cart
router.delete("/:courseId", async (req, res) => {
  const { courseId } = req.params;
  const sessionId = req.signedCookies.sid;
  console.log(courseId);
  const data = await Session.updateOne(
    { _id: sessionId },
    { $pull: { "data.cart": { courseId: courseId } } }
  );
  console.log(data);

  return res.json({ message: "cart deleted successfully" });
});

export default router;
