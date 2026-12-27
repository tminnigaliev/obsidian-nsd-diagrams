# Structorizer .nsd files (XML)

Paste the XML of a .nsd file into the block, or point to a vault file with file="diagram.nsd". Colours, comments and disabled elements are kept.

Source (in Obsidian this block is drawn as the diagram):

```nsd
<?xml version="1.0" encoding="UTF-8"?>
<root xmlns:nsd="http://structorizer.fisch.lu" version="3.32-35" text="&#34;Demo(x)&#34;" comment="&#34;&#34;" color="ffffff" type="sub" style="nice">
	<children>
		<instruction text="&#34;x &#60;- 0&#34;,&#34;y &#60;- 1&#34;" comment="" color="ffffff" rotated="0" disabled="0"></instruction>
		<alternative text="&#34;x &#60; 5&#34;" comment="" color="80ff80" disabled="0">
			<qTrue>
				<instruction text="&#34;x &#60;- x + 1&#34;" comment="" color="ffffff" rotated="0" disabled="0"></instruction>
			</qTrue>
			<qFalse color="ffffff">
			</qFalse>
		</alternative>
		<case text="&#34;x&#34;,&#34;1&#34;,&#34;2&#34;,&#34;%&#34;" comment="" color="ffffff" disabled="0">
			<qCase><instruction text="&#34;OUTPUT 1&#34;" comment="" color="ffffff" disabled="0"></instruction></qCase>
			<qCase><instruction text="&#34;OUTPUT 2&#34;" comment="" color="ffffff" disabled="0"></instruction></qCase>
			<qCase></qCase>
		</case>
		<forever comment="" color="ffffff" disabled="0"><qForever><jump text="&#34;leave&#34;" comment="" color="ffffff" disabled="1"></jump></qForever></forever>
	</children>
</root>
```

Result:

![Structorizer .nsd files (XML) 1](img/nsd-file.svg)
