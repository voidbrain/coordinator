# A robot that gets a stuck drone out of a tree

**Added:** 2027-01-02, owner in chat. **State:** evaluated the same day; the owner chose
**the spider** the same day. It is drawn in Blueprints.

The owner wants: a compact, light robot, for trees first and poles or other structures maybe later, that climbs a bare
trunk, gets past branches and frees an entangled drone. It may use hooks, ropes, arms, a small cutter, and a camera on
board or beside it. The owner can place it in the best starting spot. Asked: is it doable and useful; monkey, squirrel
or snake; alternatives; would twin robots help. The least it must do: bring a rope to the drone.

## The answer in short

- **Climb a rope, not the tree.** A line over a strong branch above the drone takes away the two hard parts, bark and
  branches. The robot is then a small winch with a camera, an arm and a cutter.
- **The rope comes first and is useful alone**: it is the least the owner asked for.
- **Two lines over two branches** do more than two robots: the robot then also moves sideways between them.
- A trunk climber that also gets past branches is a research project. Keep it for later, in simulation first.

## What others have shown

| Robot | Facts | What it means here |
|---|---|---|
| [AMBER](https://arxiv.org/html/2512.07680v3), branch crawler with spine tracks, 2025 | about 700 g, 3 motors, 3S 850 mAh; 8.3 cm/s on a level branch, 4.2 cm/s at 67.5°; carries up to 10 N | One of three climbs at 67.5° worked; side branches are not addressed; being set down by a drone is future work |
| [Treebot](https://cpr.cuhk.edu.hk/resources/press/pdf/4dedf3be088fb.pdf), inchworm with claws (from a summary of its slides) | 600 g, carries 1.75 kg, goes from trunk to branch | The best proof that a light climber can change to a branch; how well it holds depends on the bark |
| [Pruning robot of Marutomi Seiko and Gifu](https://spectrum.ieee.org/no-tree-is-safe-from-this-chainsaw-wielding-robot), 2014 | 13 kg, 0.25 m/s, trunks of 6 to 25 cm; its own weight holds it without power | Strong on straight trunks and poles; it cuts branches off and does not pass them |
| [Winch pod under a drone](https://arxiv.org/html/2403.01890v2), 2024 | pod 508 g, with its drone 1008 g; 1 mm polyester line; two small fans turn and move the pod | The nearest thing to the spider: it wrapped its line round a 73 mm branch and freed it again in 23 of 25 tries, on a test branch, not yet in a real tree |
| [Second drone with a line](https://hackaday.com/2022/12/24/drone-rescue-uses-vhs-tape-and-careful-planning) | a drone laid a tape over a beam, which then pulled up a hook | Bringing a light line by air works |
| [Second drone with a hook](https://dronedj.com/2020/03/30/drone-rescue-operation-two-dji-phantom-4s-stuck-oak-trees/) | the hook also caught branches | A hook that hangs from a drone needs a release |

## The shapes

| Shape | Bare trunk | Past branches | Frees the drone | Verdict |
|---|---|---|---|---|
| **Spider: climbs its own rope** | does not need it | does not need it | both hands free, hangs steady with two lines | **First choice** |
| Squirrel or inchworm with claws | good on rough bark, poor on smooth or wet | possible, slow, many motors | weak: it needs its grip | Later, in simulation |
| Ring with wheels round the trunk | very good, also on poles | no, unless it opens or cuts | reaches only what is near the trunk | Only for poles |
| Snake | works on pipes and poles | not shown with branches | no free hand | No |
| Monkey that swings | poor | good in theory | good in theory | No: grip, sight and balance at once |

## The plan, each step useful without the next

1. **Rope kit.** A throw weight, a thin slick line and a stronger one that the first pulls up, with a hook that lets go
   when pulled hard. Often the shake alone is enough.
2. **Line by air.** A release, printed in TPU and with one servo, on a drone the owner has: it drops a weight with the
   line behind the chosen branch. The line runs off a spool on the ground and is let go at once if it catches.
3. **Spider.** About 1 to 1.5 kg: a geared winch that holds without power, a camera with live video, a short arm with a
   hook and a soft gripper, a geared pruning cutter for twigs up to about 10 mm. A second line gives the way sideways.
4. **Maybe later: squirrel,** first in the simulation of J. F. Sebastian Army.

The energy is no problem: lifting 1.5 kg by 20 m takes about 300 J, under 0.1 Wh before losses. Grip and sight are.

**Cost, a rough estimate to be checked before buying:** kit 30 to 50 EUR, release 10 to 20 EUR, spider 120 to 220 EUR
with a receiver, batteries and video gear that exist; a squirrel 300 to 500 EUR or more.

## Cutter, twins, view

- **Cutter:** a pruning cutter, no chainsaw: on a hanging robot the saw kicks and swings it, beside propellers and a
  lithium battery.
- **Twins:** two climbers double the cost and can both get stuck. The useful pair is a drone that brings the line and
  looks from outside, and the spider that works.
- **View:** the camera on board for the work, a second one from the ground or the drone for the distance.

## How it comes back

Every line must come down again: the rope lies over the branch and is not tied, both ends on the ground; pulling one
end frees it. The robot hangs on a second thin line, so that it can be lowered when its motor or battery fails.

## Limits for safety

Never near power lines or on poles that carry them. Nobody under the tree; helmet and glasses. The stuck drone is
disarmed first, and its battery is treated as damaged. No wind, no dead branch as an anchor. In a public park the
owner of the tree is asked before anything is cut.

## The owner's answers, 2027-01-02

- **The spider.** Drones get stuck at 3 to 15 m, in various trees, mainly in Veneto.
- **Released from a drone** too, as one way and not the only one.
- It may carry a **launcher with a line** ("harpoon"). It need not reach 15 m: only the branch above, to jump up.
- **A model of our own that can untangle.** It rescues an AOS 5 v5.1 (about 730 g ready to
  fly) and a Pavo20 Pro, and later the flying wing Gremlin 640. So: a bit bigger.

## What follows from them

- **Weight: about 800 g, 1 kg at most; it lifts 1 kg.** Lighter would be easier to carry by a drone, but the load sets
  the winch and the line. A 5 inch drone is probably too small to carry it, so that way up is optional.
- **The flying wing is light (350 to 420 g) but wide and soft:** a sling round its middle, no hook on the foam.
- **A rescue loop on each aircraft,** a small cord at the centre of mass, makes the hook's work much easier. The wing is
  not printed yet, so its loop can be designed in.
- **Three ways up, one spider:** the line thrown by hand or slingshot (best up to about 8 m), the line laid by a drone, or
  the spider carried by a drone that lays the line over the branch and lets go.
- **About 35 m of line** for 15 m: up and down again, with a rest. At 0.15 m/s the climb takes under two minutes.
- **Two small fans** to turn and swing it, as the pod above has. They may make the second line unnecessary.
- **The launcher is its way to climb:** it shoots a line over the next branch, 2 to 5 m above, climbs it and shoots
  again. A spring and a blunt weight of about 30 g: about 1.5 J to 5 m, about 3 J with losses. Two lines, so that one
  always holds before the other lets go. No barbs: a harpoon that holds well does not come back. **How the grapple lets
  go of a branch on command is the riskiest part**, and is tried on a table first.
- **Untangling has an order:** hook the stuck drone to a line of its own, so that it cannot fall; cut the twigs; pull it
  out the way it came in; lower it on that line. The hook holds the frame, never a propeller or a duct.
- **Still useful:** the first line by hand, slingshot or drone saves the spider several jumps.
- **Trees of the plain:** poplars and willows break easily, so the line goes near the trunk; black locust has thorns, so
  the line must stand rubbing and the gripper must not be soft foam.

## Open

Which drone carries the spider, if any.
