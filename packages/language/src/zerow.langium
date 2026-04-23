grammar Zerow

entry Program:
    (units+=Unit)*
    (statements+=(Declare | Assign))*
    (returns+=Return)*;

Unit: 
    'unit' name=ID;

Declare: 
    'declare' name=ID 'equals' expr=Expr;

Assign:
    'assign' expr=Expr 'to' target=[Declare:ID];

Return:
    'returns' expr=Expr;

Expr:
    AddSub;

AddSub infers Expr:
    left=MulDiv ({infer BinaryExpr.left=current} op=('add'|'sub') right=MulDiv)*;

MulDiv infers Expr:
    left=Unary ({infer BinaryExpr.left=current} op=('mul' | 'div') right=Unary)*;

Unary infers Expr:
    {infer NegExpr} 'neg' expr=Primary | Primary;

Primary infers Expr:
    '(' Expr ')' | {infer IntLiteral} value=INT '[' unit=[Unit] ']' | {infer VarRef} ref=[Declare];

hidden terminal WS: /\s+/;
terminal ID: /[_a-zA-Z][\w_]*/;
terminal INT returns number: /[0-9]+/;

hidden terminal ML_COMMENT: /\/\*[\s\S]*?\*\//;
hidden terminal SL_COMMENT: /\/\/[^\n\r]*/;
