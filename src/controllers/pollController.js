import prisma from "../utils/prismaClient.js";

export const createPoll = async (req, res) => {
  const { question, options, creatorId } = req.body; // options is an array of strings

  if (!question || !options || !creatorId || options.length < 2) {
    return res.status(400).json({
      error: "Question, creatorId, and at least two options are required.",
    });
  }

  try {
    const newPoll = await prisma.poll.create({
      data: {
        question,
        creatorId,
        options: {
          create: options.map((text) => ({ text })), // Nested write to create options
        },
      },
      include: {
        options: true, // Include the created options in the response
      },
    });
    res.status(201).json(newPoll);
  } catch (error) {
    res.status(500).json({ error: "Could not create poll." });
  }
};

export const getPollById = async (req, res) => {
  const { id } = req.params;
  try {
    const poll = await prisma.poll.findUnique({
      where: { id },
      include: {
        options: {
          select: {
            id: true,
            text: true,
            _count: {
              // Get the count of votes for each option
              select: { votes: true },
            },
          },
        },
      },
    });

    if (!poll) {
      return res.status(404).json({ error: "Poll not found." });
    }

    // Format the response to be cleaner
    const formattedPoll = {
      ...poll,
      options: poll.options.map((opt) => ({
        id: opt.id,
        text: opt.text,
        voteCount: opt._count.votes,
      })),
    };

    res.status(200).json(formattedPoll);
  } catch (error) {
    res.status(500).json({ error: "Could not retrieve poll." });
  }
};

export const submitVote = async (req, res) => {
  const { pollId } = req.params;
  const { userId, optionId } = req.body;

  if (!userId || !optionId) {
    return res.status(400).json({ error: "userId and optionId are required." });
  }

  try {
    await prisma.vote.create({
      data: {
        userId,
        pollOptionId: optionId,
      },
    });

    // After voting, get updated results to broadcast
    const updatedPoll = await prisma.poll.findUnique({
      where: { id: pollId },
      include: {
        options: {
          select: {
            id: true,
            text: true,
            _count: { select: { votes: true } },
          },
        },
      },
    });

    const formattedResults = updatedPoll.options.map((opt) => ({
      id: opt.id,
      text: opt.text,
      voteCount: opt._count.votes,
    }));

    console.log("Broadcasting update to poll:", pollId, formattedResults);
    // Use the io instance attached to the req object to broadcast
    req.io.to(pollId).emit("updateVotes", formattedResults);

    res.status(201).json({ message: "Vote submitted successfully." });
  } catch (error) {
    if (error.code === "P2002") {
      // Unique constraint failed
      return res
        .status(409)
        .json({ error: "User has already voted for this option." });
    }
    res.status(500).json({ error: "Could not submit vote." });
  }
};
